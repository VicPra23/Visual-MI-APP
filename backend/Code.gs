// ==================================================
// XIAOMI VISUAL APP - Backend V5.1 (Fixed Pro)
// ==================================================

const CONFIG = {
  SS_ID: "1Xht-QU2wRpWNBgT0dqyJkfM9SHD610mhO9y-W3lzonM",
  DRIVE_FOLDER_ID: "1e5uJurcqaTgDGfgHlp2vKyWmpOFhV_-U",
  LOCK_TIMEOUT: 15000,
  SESSION_TTL_SECONDS: 2592000, // 30 días en PropertiesService
  CACHE_MAX_TTL_SECONDS: 21600, // Límite máximo documentado de CacheService (6 h)
  MAX_ACTIVE_SESSIONS: 200,
  MAX_SESSIONS_PER_USER: 5
};

function _evictSessionKeys(propStore, cache, keysToDelete) {
  if (!Array.isArray(keysToDelete) || keysToDelete.length === 0) return;
  keysToDelete.forEach(k => {
    try { propStore.deleteProperty(k); } catch (e) {}
    if (cache) {
      try { cache.remove(k); } catch (e) {}
    }
  });
}

function purgeExpiredSessions(targetEmailNorm) {
  const lock = LockService.getScriptLock();
  const locked = lock.tryLock(5000);
  try {
    const propStore = PropertiesService.getScriptProperties();
    const cache = CacheService.getScriptCache();
    const props = propStore.getProperties();
    const keys = Object.keys(props);
    const now = Date.now();
    const activeSessions = [];
    const expiredKeys = [];

    keys.forEach(key => {
      if (key.indexOf('session:') !== 0) return;
      try {
        const parsed = JSON.parse(props[key]);
        if (!parsed || !parsed.expiresAt || now > parsed.expiresAt) {
          expiredKeys.push(key);
        } else {
          activeSessions.push({
            key: key,
            emailNorm: normalizeAuthStr(parsed.email),
            expiresAt: Number(parsed.expiresAt) || 0
          });
        }
      } catch (e) {
        expiredKeys.push(key);
      }
    });

    _evictSessionKeys(propStore, cache, expiredKeys);

    const evictedMap = {};
    const maxPerUser = Math.max(1, Number(CONFIG.MAX_SESSIONS_PER_USER) || 5);
    if (targetEmailNorm) {
      const userSessions = activeSessions
        .filter(s => s.emailNorm === targetEmailNorm)
        .sort((a, b) => a.expiresAt - b.expiresAt);
      const excessUser = userSessions.length - (maxPerUser - 1);
      if (excessUser > 0) {
        const toDrop = userSessions.slice(0, excessUser).map(s => s.key);
        toDrop.forEach(k => { evictedMap[k] = true; });
        _evictSessionKeys(propStore, cache, toDrop);
      }
    }

    const maxGlobal = Math.max(10, Number(CONFIG.MAX_ACTIVE_SESSIONS) || 200);
    const remaining = activeSessions
      .filter(s => !evictedMap[s.key])
      .sort((a, b) => a.expiresAt - b.expiresAt);
    const excessGlobal = remaining.length - (maxGlobal - 1);
    if (excessGlobal > 0) {
      _evictSessionKeys(propStore, cache, remaining.slice(0, excessGlobal).map(s => s.key));
    }
  } finally {
    if (locked) {
      try { lock.releaseLock(); } catch (e) {}
    }
  }
}

function revokeSession(token) {
  const cleanToken = String(token || '').trim();
  if (!cleanToken) return false;
  const key = 'session:' + cleanToken;
  try { CacheService.getScriptCache().remove(key); } catch (e) {}
  try { PropertiesService.getScriptProperties().deleteProperty(key); } catch (e) {}
  return true;
}

function createSession(user) {
  const targetEmailNorm = normalizeAuthStr(user && user.email);
  try {
    purgeExpiredSessions(targetEmailNorm);
  } catch (e) {
    console.warn('purgeExpiredSessions warning:', e);
  }
  const token = Utilities.getUuid() + Utilities.getUuid();
  const session = {
    email: String(user.email || '').trim().toLowerCase(),
    rol: String(user.rol || '').trim().toUpperCase(),
    expiresAt: Date.now() + CONFIG.SESSION_TTL_SECONDS * 1000
  };
  const serialized = JSON.stringify(session);
  // Persistir primero en PropertiesService (fuente durable de 30 días)
  PropertiesService.getScriptProperties().setProperty('session:' + token, serialized);
  // Guardar en CacheService acotado a <= 21600 s y sin abortar si CacheService falla
  try {
    const cacheTtl = Math.min(CONFIG.SESSION_TTL_SECONDS, CONFIG.CACHE_MAX_TTL_SECONDS || 21600);
    CacheService.getScriptCache().put('session:' + token, serialized, cacheTtl);
  } catch (cacheErr) {
    console.warn('CacheService.put createSession warning:', cacheErr);
  }
  return token;
}

function requireSession(token) {
  if (!token) throw new Error('Sesión no válida o caducada');
  const key = 'session:' + token;
  const cache = CacheService.getScriptCache();
  let serialized = null;
  try {
    serialized = cache.get(key);
  } catch (cacheGetErr) {
    console.warn('CacheService.get warning:', cacheGetErr);
  }
  if (!serialized) {
    serialized = PropertiesService.getScriptProperties().getProperty(key);
  }
  if (!serialized) throw new Error('Sesión no válida o caducada');

  let session;
  try {
    session = JSON.parse(serialized);
  } catch (parseErr) {
    throw new Error('Sesión no válida o caducada');
  }
  if (!session || !session.expiresAt || Date.now() > session.expiresAt) {
    try { cache.remove(key); } catch (e) {}
    try { PropertiesService.getScriptProperties().deleteProperty(key); } catch (e) {}
    throw new Error('Sesión no válida o caducada');
  }

  // Refresco en CacheService aislado y acotado a 21600 s; nunca debe invalidar una sesión válida
  try {
    const remainingSec = Math.max(1, Math.floor((session.expiresAt - Date.now()) / 1000));
    const cacheTtl = Math.min(CONFIG.CACHE_MAX_TTL_SECONDS || 21600, remainingSec);
    cache.put(key, serialized, cacheTtl);
  } catch (cachePutErr) {
    console.warn('CacheService.put refresh warning:', cachePutErr);
  }
  return session;
}

function normalizeAuthStr(val) {
  let s = String(val || '').trim().toLowerCase();
  try { s = s.normalize('NFD').replace(/[\u0300-\u036f]/g, ''); } catch (e) {}
  return s.replace(/\s+/g, ' ').trim();
}

function matchesIdentity(cellValue, targetNorm) {
  const target = normalizeAuthStr(targetNorm);
  if (!cellValue || !target) return false;
  const parts = String(cellValue).split(/[,;/|]+/);
  for (let i = 0; i < parts.length; i++) {
    if (normalizeAuthStr(parts[i]) === target) return true;
  }
  return false;
}

function isAdminSession(session) {
  if (!session) return false;
  const rol = normalizeAuthStr(session.rol);
  const email = normalizeAuthStr(session.email);
  return (
    rol === 'admin' ||
    rol === 'administrador' ||
    rol.indexOf('admin') !== -1 ||
    rol.indexOf('coordinad') !== -1 ||
    rol.indexOf('super') !== -1 ||
    rol.indexOf('direcc') !== -1 ||
    rol.indexOf('gestion') !== -1 ||
    rol.indexOf('jefe') !== -1 ||
    email.indexOf('alicia') !== -1 ||
    email.indexOf('muruzabal') !== -1
  );
}

function isAMSession(session) {
  if (!session || isAdminSession(session)) return false;
  const rol = normalizeAuthStr(session.rol);
  return (
    rol === 'am' ||
    rol.indexOf('area manager') !== -1 ||
    rol.indexOf('manager') !== -1 ||
    rol.indexOf('responsable') !== -1
  );
}

function requireAdmin(session) {
  if (!isAdminSession(session)) {
    throw new Error('Acceso denegado: requiere permisos de administrador');
  }
}

function getUserAllowedStoresMap(ss, emailOrSession) {
  const names = {};
  const rmsSet = {};
  const isObj = emailOrSession && typeof emailOrSession === 'object';
  const rawEmail = isObj ? emailOrSession.email : emailOrSession;
  const rawRol = isObj ? emailOrSession.rol : '';
  const cleanEmail = normalizeAuthStr(rawEmail);
  if (!cleanEmail) return { names: names, rms: rmsSet };

  const isAM = isAMSession({ email: rawEmail, rol: rawRol });

  const storesSheet = getSheetDefensive(ss, 'Tiendas');
  if (!storesSheet) return { names: names, rms: rmsSet };

  const sData = getFastValues(storesSheet);
  if (sData.length <= 1) return { names: names, rms: rmsSet };
  sData.shift();

  sData.forEach(r => {
    const storeRms = normalizeAuthStr(r[0]);
    const storeName = normalizeAuthStr(r[2]);

    const matches = isAM
      ? matchesIdentity(r[12], cleanEmail)
      : matchesIdentity(r[3] || r[4], cleanEmail);

    if (matches) {
      if (storeName) names[storeName] = true;
      if (storeRms) rmsSet[storeRms] = true;
    }
  });

  return { names: names, rms: rmsSet };
}

function isStoreAllowedForUser(allowedMap, tienda, rms) {
  if (!allowedMap) return false;
  const tNorm = normalizeAuthStr(tienda);
  const rNorm = normalizeAuthStr(rms);
  return Boolean((tNorm && allowedMap.names[tNorm]) || (rNorm && allowedMap.rms[rNorm]));
}

function doGet(e) {
  const callback = e && e.parameter ? e.parameter.callback : null;
  try {
    const action = e && e.parameter ? e.parameter.action : '';

    // Única lectura pública permitida por GET/JSONP: lista mínima de usuarios para pantalla de login.
    // Todas las operaciones autenticadas deben usar POST para no exponer sessionToken en URL/logs.
    if (action !== 'getUserList') {
      return jsonResponse({ success: false, message: 'Usa POST para acciones autenticadas' }, callback);
    }

    const ss = SpreadsheetApp.openById(CONFIG.SS_ID);
    return jsonResponse(getUserList(ss), callback);
  } catch (err) {
    return jsonResponse({
      success: false,
      message: 'Error en doGet: ' + err.toString()
    }, callback);
  }
}

function doPost(e) {
  try {
    if (!e || !e.postData || !e.postData.contents) {
      return jsonResponse({ success: false, message: 'Cuerpo de petición vacío' });
    }

    let data;
    try {
      data = JSON.parse(e.postData.contents);
    } catch (parseErr) {
      return jsonResponse({ success: false, message: 'JSON inválido en el cuerpo de la petición: ' + parseErr.toString() });
    }

    const ss = SpreadsheetApp.openById(CONFIG.SS_ID);
    const isOptionalSession = (data.action === 'login' || data.action === 'logout');
    const session = isOptionalSession ? null : requireSession(data.sessionToken);

    // Una incidencia nueva siempre entra como Abierta. La transición a
    // Gestionado se controla exclusivamente en resolveIncident y requiere
    // un administrador.
    if (session && data.action === 'submitReport') data.estado = 'Abierta';

    switch (data.action) {
      case 'login': {
        const loginResult = handleLogin(ss, data.email, data.password);
        if (loginResult.success) loginResult.sessionToken = createSession(loginResult.user);
        return jsonResponse(loginResult);
      }
      case 'logout':
        if (data.sessionToken) revokeSession(data.sessionToken);
        return jsonResponse({ success: true });
      case 'getDashboardData':
        return jsonResponse(getDashboardData(ss, session));
      case 'getLaunches':
        return jsonResponse(getDataFromSheet(ss, 'Lanzamientos'));
      case 'getMaterials':
        return jsonResponse(getDataFromSheet(ss, 'Materiales'));
      case 'getDevices':
        return jsonResponse(getDataFromSheet(ss, 'Dispositivos'));
      case 'getDiagnostics':
        requireAdmin(session);
        return jsonResponse(getDiagnostics(ss));
      case 'submitReport':
        return jsonResponse(handleSubmitReport(ss, data, session));
      case 'submitLaunchChecklist':
        return jsonResponse(handleSubmitLaunchChecklist(ss, data, session));
      case 'submitCustomLaunchForm':
        return jsonResponse(handleSubmitCustomLaunchForm(ss, data, session));
      case 'uploadFile':
        return jsonResponse(handleFileUpload(data));
      case 'resolveIncident':
        return jsonResponse(resolveIncident(ss, data, session));
      case 'getLaunchStatuses':
        return jsonResponse(getLaunchStatuses(ss, data.usuario, data.lanzamiento, session));
      case 'deleteLaunchValidation':
        requireAdmin(session);
        return jsonResponse(deleteLaunchValidation(ss, data.id));
      case 'updateLaunchValidation':
        requireAdmin(session);
        return jsonResponse(updateLaunchValidation(ss, data));
      case 'deleteReport':
        return jsonResponse(deleteReport(ss, data.id, session));
      case 'getMessagingUsers':
        return jsonResponse(getMessagingUsers(ss));
      case 'sendMessage':
        return jsonResponse(sendInstantMessage(ss, data, session));
      case 'getMessages':
        return jsonResponse(getUserMessages(ss, data.email, session));
      case 'markMessageRead':
        return jsonResponse(markInstantMessageRead(ss, data.messageId, session));
      case 'markAllMessagesRead':
        return jsonResponse(markAllMessagesRead(ss, data.email, data.msgIds, session));
      case 'updateFeishuImei':
        return jsonResponse(handleUpdateFeishuImei(ss, data, session));
      case 'bulkUpdateFeishuImeis':
        return jsonResponse(handleBulkUpdateFeishuImeis(ss, data, session));
      case 'getFeishuImeis':
        return jsonResponse(handleGetFeishuImeis(ss, session));
      case 'initLdusStockSheet':
        requireAdmin(session);
        return jsonResponse(handleInitLdusStockSheet(ss, data));
      case 'getLdusStockStatus':
        return jsonResponse(handleGetLdusStockStatus(ss));
      case 'reportTerminalChange':
        return jsonResponse(handleReportTerminalChange(ss, data, session));
      case 'addLdusStockDevice':
        return jsonResponse(handleAddLdusStockDevice(ss, data, session));
      case 'recordDevolucion':
        return jsonResponse(handleRecordDevolucion(ss, data, session));
      case 'getDevoluciones':
        return jsonResponse(handleGetDevoluciones(ss, session));
      case 'getLiveTiendas': {
        const liveRes = getLiveStoresForSession(ss, session);
        return jsonResponse({
          success: true,
          hasLiveTiendas: liveRes.hasSheet,
          tiendas: liveRes.stores
        });
      }
      case 'syncMissingMMStores':
        requireAdmin(session);
        return jsonResponse(syncMissingMMStoresToSheet(ss));
      default:
        return jsonResponse({ success: false, message: 'Acción POST no válida: ' + data.action });
    }
  } catch (err) {
    const msg = err && err.message ? err.message : String(err);
    const isAuthErr = msg.indexOf('Sesión no válida o caducada') !== -1;
    const payload = {
      success: false,
      message: isAuthErr ? 'Sesión no válida o caducada' : ('Error en doPost: ' + err.toString())
    };
    if (isAuthErr) payload.code = 'SESSION_EXPIRED';
    return jsonResponse(payload);
  }
}

function jsonResponse(data, callback) {
  const output = JSON.stringify(data);
  if (callback) {
    const cbStr = String(callback).trim();
    if (/^[a-zA-Z_$][0-9a-zA-Z_$.]{0,63}$/.test(cbStr)) {
      return ContentService.createTextOutput(cbStr + "(" + output + ")")
        .setMimeType(ContentService.MimeType.JAVASCRIPT);
    }
  }
  return ContentService.createTextOutput(output)
    .setMimeType(ContentService.MimeType.JSON);
}

function generateUUID(prefix) {
  return prefix + "-" + Math.random().toString(36).substr(2, 9).toUpperCase();
}

function getSheetDefensive(ss, name) {
  const lowerName = String(name || '').toLowerCase().trim();
  if (!lowerName) return null;
  let sheet = ss.getSheetByName(name);
  if (sheet) return sheet;

  const sheets = ss.getSheets();
  const wantsStaging = lowerName.endsWith('__staging');
  const candidates = sheets.filter(s => {
    const sName = s.getName().toLowerCase().trim();
    return wantsStaging || !sName.endsWith('__staging');
  });

  // Priorizar coincidencia exacta insensible a mayúsculas antes del fallback por subcadena
  sheet = candidates.find(s => s.getName().toLowerCase().trim() === lowerName);
  if (sheet) return sheet;

  sheet = candidates.find(s => {
    const sName = s.getName().toLowerCase().trim();
    return sName.includes(lowerName) || lowerName.includes(sName);
  });
  return sheet || null;
}

function getDataFromSheet(ss, sheetName) {
  const sheet = getSheetDefensive(ss, sheetName);
  if (!sheet) return [];
  const data = getFastValues(sheet);
  if (data.length <= 1) return [];
  const headers = data.shift();
  
  const tz = ss.getSpreadsheetTimeZone();
  return data.map(row => {
    const obj = {};
    headers.forEach((h, i) => {
      let val = row[i];
      if (val instanceof Date) {
        val = Utilities.formatDate(val, tz, "yyyy-MM-dd");
      }
      const key = h.toString().trim();
      obj[key] = val;
      obj['col' + i] = val; // Añadimos acceso directo por índice numérico para robustez
    });
    return obj;
  });
}

function getUserList(ss) {
  const sheet = getSheetDefensive(ss, 'Usuarios');
  if (!sheet) return [];
  const data = getFastValues(sheet);
  if (data.length <= 1) return [];
  data.shift();
  // Estructura: A: Usuario, B: Password, C: Rol
  return data.map(r => ({ email: r[0], nombre: r[0] })).filter(u => u.email);
}

function isValidUniqueRms(val) {
  const s = String(val || '').trim().toUpperCase();
  if (!s || s.length < 3) return false;
  if (/^(?:-|0+|N\/A|NA|S\/N|SN|SIN\s*RMS|PENDIENTE|NONE|NULL|TBD)+$/i.test(s)) return false;
  return true;
}

function getLiveStoresForSession(ss, sessionObj) {
  const storesSheet = getSheetDefensive(ss, 'Tiendas');
  if (!storesSheet) {
    return { hasSheet: false, stores: [], allByKey: {}, allByName: {}, uniqueByRms: {}, ambiguousRms: {}, headers: [], totalRows: 0, sampleRow: [], isAdmin: false, userRole: '', cleanEmail: '' };
  }

  const sData = getFastValues(storesSheet);
  if (!sData || sData.length === 0) {
    return { hasSheet: true, stores: [], allByKey: {}, allByName: {}, uniqueByRms: {}, ambiguousRms: {}, headers: [], totalRows: 0, sampleRow: [], isAdmin: false, userRole: '', cleanEmail: '' };
  }

  const headers = sData.shift() || [];
  const isAdmin = isAdminSession(sessionObj);
  const userRole = String((sessionObj && sessionObj.rol) || '').trim().toUpperCase();
  const isAM = isAMSession(sessionObj);
  const cleanEmail = normalizeAuthStr((sessionObj && sessionObj.email) || '');

  const allByKey = {};
  const allByName = {};
  const uniqueByRms = {};
  const ambiguousRms = {};
  const stores = [];

  sData.forEach(r => {
    const storeName = String(r[2] || '').trim();
    if (!storeName) return;

    const ownerStr = String(r[3] || '').trim() || String(r[4] || '').trim();
    const storeObj = {
      nombre: storeName,
      cuenta: r[1] || '',
      rms: r[0] || '',
      usuario: ownerStr,
      gpv: ownerStr,
      am: r[12] || '',
      owner: ownerStr
    };

    headers.forEach((header, index) => {
      const hName = String(header || '').trim();
      if (hName && hName !== 'nombre') {
        storeObj[hName] = r[index];
      }
    });

    const normName = normalizeAuthStr(storeName);
    const normRms = String(storeObj.rms || '').trim().toUpperCase();
    if (normName && !allByName[normName]) {
      allByName[normName] = storeObj;
      allByKey[normName] = storeObj;
    }
    if (isValidUniqueRms(normRms)) {
      if (ambiguousRms[normRms]) {
        // Ya marcado como ambiguo
      } else if (uniqueByRms[normRms] && normalizeAuthStr(uniqueByRms[normRms].nombre) !== normName) {
        delete uniqueByRms[normRms];
        ambiguousRms[normRms] = true;
      } else if (!uniqueByRms[normRms]) {
        uniqueByRms[normRms] = storeObj;
      }
    }

    let allowed = false;
    if (isAdmin) {
      allowed = true;
    } else if (isAM) {
      allowed = Boolean(cleanEmail && matchesIdentity(r[12], cleanEmail));
    } else {
      allowed = Boolean(cleanEmail && matchesIdentity(r[3] || r[4], cleanEmail));
    }

    if (allowed) {
      stores.push(storeObj);
    }
  });

  return {
    hasSheet: true,
    stores: stores,
    allByKey: allByKey,
    allByName: allByName,
    uniqueByRms: uniqueByRms,
    ambiguousRms: ambiguousRms,
    headers: headers,
    totalRows: sData.length,
    sampleRow: sData[0] || [],
    isAdmin: isAdmin,
    userRole: userRole,
    cleanEmail: cleanEmail
  };
}

function handleLogin(ss, email, password) {
  const sheet = getSheetDefensive(ss, 'Usuarios');
  if (!sheet) return { success: false, message: 'Error: Hoja Usuarios no encontrada' };
  
  const data = getFastValues(sheet);
  data.shift();
  
  // r[0]: Usuario, r[1]: Password, r[2]: Rol
  const user = data.find(r => String(r[0]).trim().toLowerCase() === String(email).trim().toLowerCase() && String(r[1]).trim() === String(password).trim());
  if (user) {
    const liveStoresRes = getLiveStoresForSession(ss, { email: user[0], rol: user[2] });
    const debugInfo = liveStoresRes.hasSheet ? {
      isAdmin: liveStoresRes.isAdmin,
      userRole: liveStoresRes.userRole,
      cleanEmail: liveStoresRes.cleanEmail,
      totalStoresInSheet: liveStoresRes.totalRows,
      headers: liveStoresRes.headers,
      sampleRow: liveStoresRes.sampleRow
    } : {};
    
    return { 
      success: true, 
      user: { 
        nombre: user[0], 
        email: user[0], 
        rol: user[2],
        tiendas: liveStoresRes.stores,
        _hasLiveTiendas: liveStoresRes.hasSheet
      },
      debug: debugInfo
    };
  }
  return { success: false, message: 'Usuario o contraseña incorrectos' };
}

function getDashboardData(ss, sessionOrRol) {
  const sessionObj = (sessionOrRol && typeof sessionOrRol === 'object') ? sessionOrRol : { rol: String(sessionOrRol || ''), email: '' };
  const isAdmin = isAdminSession(sessionObj);
  const allowedStores = !isAdmin ? getUserAllowedStoresMap(ss, sessionObj) : null;
  const sessionEmail = normalizeAuthStr(sessionObj.email);
  const mobSheet = getSheetDefensive(ss, 'Reporte mobiliario');
  const devSheet = getSheetDefensive(ss, 'Reporte dispositivo');
  
  let mobReports = getFastValues(mobSheet);
  let devReports = getFastValues(devSheet);
  
  let allReports = [];
  let openTotal = 0;
  let pendingTotal = 0;
  
  const tz = ss.getSpreadsheetTimeZone();

  // Helper defensivo para evitar que enlaces de Drive caigan en tiempo o días en fechaCierre
  function extractStatusTimePhotos(r, idxEstado, idxFechaCierre, idxTiempo, idxFotos) {
    let estado = r[idxEstado] || '';
    let fechaCierre = r[idxFechaCierre] || '';
    let tiempo = r[idxTiempo] || '';
    let fotos = r[idxFotos] || '';

    const sTiempo = String(tiempo || '').trim();
    const sCierre = String(fechaCierre || '').trim();
    const sFotos = String(fotos || '').trim();

    if (sTiempo.includes('http') || sTiempo.includes('drive.google.com') || sTiempo.includes('/d/')) {
      fotos = sTiempo;
      tiempo = '';
    } else if (sCierre.includes('http') || sCierre.includes('drive.google.com') || sCierre.includes('/d/')) {
      fotos = sCierre;
      fechaCierre = '';
    }

    if (tiempo === '' || tiempo === undefined || tiempo === null || isNaN(tiempo)) {
      if (sCierre !== '' && !isNaN(sCierre) && !sCierre.includes('-') && !sCierre.includes('/')) {
        tiempo = Number(sCierre);
        fechaCierre = '';
      } else if (sFotos !== '' && !isNaN(sFotos) && !sFotos.includes('http')) {
        tiempo = Number(sFotos);
      }
    }

    return { estado, fechaCierre, tiempo, fotos };
  }

  // 1. Procesar Mobiliario
  if (mobReports.length > 1) {
    mobReports.shift();
    mobReports.forEach((r, idx) => {
      const hasData = r.some(c => c !== '' && c !== null && c !== undefined);
      if (!hasData) return;
      const id = r[0] ? String(r[0]).trim() : ('MOB_AUTO_' + (idx + 1));
      const parsed = extractStatusTimePhotos(r, 14, 15, 16, 17);
      const est = String(parsed.estado || '').trim().toLowerCase(); 
      if (est === 'abierta') openTotal++;
      if (est === 'gestionado') pendingTotal++;
      
      allReports.push({
        id: id,
        fecha: r[1] instanceof Date ? Utilities.formatDate(r[1], tz, "yyyy-MM-dd HH:mm:ss") : r[1],
        usuario: r[2],
        cuenta: r[3],
        tienda: r[4],
        rms: r[5] || '',
        categoria: 'Mobiliario',
        subcategoria: r[7],
        enviar: r[8] || '',
        motivo: r[9],
        modelo: r[10] || '',
        codigoDispositivo: r[11] || '',
        cantidad: r[12] || '',
        descripcion: r[13] || '', 
        estado: parsed.estado,  
        fechaCierre: parsed.fechaCierre,
        tiempo: parsed.tiempo,  
        fotos: parsed.fotos,
        tipo: `Mobiliario: ${r[7] || ''} > ${r[9] || ''}`
      });
    });
  }

  // 2. Procesar Dispositivo: AGRUPAR POR ID
  if (devReports.length > 1) {
    devReports.shift();
    const devMap = {};
    
    devReports.forEach((r, idx) => {
      const hasData = r.some(c => c !== '' && c !== null && c !== undefined);
      if (!hasData) return;
      const id = r[0] ? String(r[0]).trim() : ('DEV_AUTO_' + (idx + 1));
      const item = {
        tipoReporte: r[2] || '',
        tipologia: r[8] || '',
        modelo: r[9] || '',
        codigoDispositivo: r[10] || '',
        cantidad: r[11] || 1
      };
      
      if (!devMap[id]) {
        const parsed = extractStatusTimePhotos(r, 16, 17, 18, 19);
        const est = String(parsed.estado || '').trim().toLowerCase();
        if (est === 'abierta') openTotal++;
        if (est === 'gestionado') pendingTotal++;
        
        devMap[id] = {
          id: id,
          fecha: r[1] instanceof Date ? Utilities.formatDate(r[1], tz, "yyyy-MM-dd HH:mm:ss") : r[1],
          usuario: r[3],
          cuenta: r[4],
          tienda: r[5],
          rms: r[6] || '',
          categoria: 'Dispositivo',
          tipologia: r[8] || '', 
          subcategoria: r[12],
          enviar: r[13] || '',
          motivo: r[14],
          descripcion: r[15],
          estado: parsed.estado,
          fechaCierre: parsed.fechaCierre,
          tiempo: parsed.tiempo,
          fotos: parsed.fotos,
          dispositivos: [item],
          tipo: `Dispositivo: ${r[12] || ''} > ${r[14] || ''}`
        };
      } else {
        devMap[id].dispositivos.push(item);
      }
    });
    
    // Volcar a allReports
    Object.keys(devMap).forEach(k => allReports.push(devMap[k]));
  }

  // 3. Procesar Pantalla
  const screenSheet = getSheetDefensive(ss, 'Reporte Pantalla');
  let screenReports = screenSheet ? getFastValues(screenSheet) : [];
  if (screenReports.length > 1) {
    screenReports.shift();
    screenReports.forEach((r, idx) => {
      const hasData = r.some(c => c !== '' && c !== null && c !== undefined);
      if (!hasData) return;
      const id = r[0] ? String(r[0]).trim() : ('SCR_AUTO_' + (idx + 1));
      const parsed = extractStatusTimePhotos(r, 8, 9, 10, 11);
      const est = String(parsed.estado || '').trim().toLowerCase();
      if (est === 'abierta') openTotal++;
      if (est === 'gestionado') pendingTotal++;

      allReports.push({
        id: id,
        fecha: r[1] instanceof Date ? Utilities.formatDate(r[1], tz, "yyyy-MM-dd HH:mm:ss") : r[1],
        usuario: r[2],
        cuenta: r[3],
        tienda: r[4],
        rms: r[5] || '',
        categoria: 'Pantalla Digital',
        subcategoria: '',
        enviar: '',
        motivo: '',
        cantidad: 1,
        descripcion: r[7] || '',
        estado: parsed.estado || 'Abierta',
        fechaCierre: parsed.fechaCierre,
        tiempo: parsed.tiempo,
        fotos: parsed.fotos,
        tipo: 'Pantalla Digital'
      });
    });
  }

  // 4. Procesar Lonas
  const lonaSheet = getSheetDefensive(ss, 'Reportes Lonas');
  let lonaReports = lonaSheet ? getFastValues(lonaSheet) : [];
  if (lonaReports.length > 1) {
    lonaReports.shift();
    const lonaMap = {};
    lonaReports.forEach((r, idx) => {
      const hasData = r.some(c => c !== '' && c !== null && c !== undefined);
      if (!hasData) return;
      const id = r[0] ? String(r[0]).trim() : ('LONA_AUTO_' + (idx + 1));
      const item = {
        modelo: r[9] || '',
        codigoDispositivo: r[10] || '',
        cantidad: r[11] || 1
      };
      
      if (!lonaMap[id]) {
        const parsed = extractStatusTimePhotos(r, 14, 15, 16, 17);
        const est = String(parsed.estado || '').trim().toLowerCase();
        if (est === 'abierta') openTotal++;
        if (est === 'gestionado') pendingTotal++;
        
        lonaMap[id] = {
          id: id,
          fecha: r[1] instanceof Date ? Utilities.formatDate(r[1], tz, "yyyy-MM-dd HH:mm:ss") : r[1],
          usuario: r[2],
          cuenta: r[3],
          tienda: r[4],
          rms: r[5] || '',
          categoria: 'Lona',
          tipologia: r[7] || '', 
          subcategoria: r[7] || '',
          enviar: r[12] || '',
          motivo: r[8] || '',
          descripcion: r[13] || '',
          estado: r[14] || 'Abierta',
          fechaCierre: r[15] || '',
          tiempo: r[16] || 0,
          fotos: r[17] || '',
          dispositivos: [item],
          tipo: `Lona: ${r[7] || ''} > ${r[8] || ''}`
        };
      } else {
        lonaMap[id].dispositivos.push(item);
      }
    });
    
    Object.keys(lonaMap).forEach(k => allReports.push(lonaMap[k]));
  }

  // Invertir para tener últimos primero por defecto en array separado de las incidencias de lanzamiento
  allReports = allReports.reverse();

  const incSheet = getSheetDefensive(ss, 'Incidencias Lanzamientos');
  let incidentStats = { total: 0, abiertos: 0, pendientes: 0 };
  let mappedIncidents = [];
  if (incSheet) {
    const incData = getFastValues(incSheet);
    if (incData.length > 1) {
      incData.shift();
      incidentStats.total = incData.length;
      incData.forEach(row => {
        const estado = String(row[8] || '').toLowerCase(); // Index 8 is Estado
        if (estado.includes('abiert') || estado.includes('open')) incidentStats.abiertos++;
        if (estado.includes('pendient')) incidentStats.pendientes++;
      });
      
      mappedIncidents = incData.map((r, idx) => {
        return {
          id: r[0] ? String(r[0]).trim() : ('INC_AUTO_' + (idx + 1)),
          fecha: r[1] instanceof Date ? Utilities.formatDate(r[1], tz, "yyyy-MM-dd HH:mm:ss") : r[1],
          usuario: r[2],
          cuenta: r[3],
          tienda: r[4],
          rms: r[5] || '',
          tipo: 'Lanzamiento: ' + (r[6] || ''),
          cantidad: 1,
          enviar: '',
          descripcion: r[7],
          estado: r[8],
          tiempo: r[9],
          fotos: r[10] || ''
        };
      });
    }
  }

  const valSheet = getSheetDefensive(ss, 'Validaciones de Lanzamiento');
  let launchStats = { total: 0, realizadas: 0, pendientes: 0, conIncidente: 0 };
  if (valSheet) {
    const valData = getFastValues(valSheet);
    if (valData.length > 1) {
      valData.shift();
      launchStats.realizadas = valData.length;
    }
    launchStats.conIncidente = incidentStats.total;
  }

  // Si no es administrador, filtrar reportes e incidentes al ámbito estricto del usuario autenticado
  if (!isAdmin) {
    allReports = allReports.filter(rep => {
      const repUser = normalizeAuthStr(rep.usuario);
      return (sessionEmail && repUser === sessionEmail) || isStoreAllowedForUser(allowedStores, rep.tienda, rep.rms);
    });
    mappedIncidents = mappedIncidents.filter(rep => {
      const repUser = normalizeAuthStr(rep.usuario);
      return (sessionEmail && repUser === sessionEmail) || isStoreAllowedForUser(allowedStores, rep.tienda, rep.rms);
    });

    openTotal = 0;
    pendingTotal = 0;
    allReports.forEach(rep => {
      const est = String(rep.estado || '').trim().toLowerCase();
      if (est === 'abierta') openTotal++;
      if (est === 'gestionado') pendingTotal++;
    });

    incidentStats = { total: mappedIncidents.length, abiertos: 0, pendientes: 0 };
    mappedIncidents.forEach(rep => {
      const est = String(rep.estado || '').toLowerCase();
      if (est.indexOf('abiert') !== -1 || est.indexOf('open') !== -1) incidentStats.abiertos++;
      if (est.indexOf('pendient') !== -1) incidentStats.pendientes++;
    });
    launchStats.conIncidente = incidentStats.total;
  }

  // Combinar reportes e incidentes de lanzamiento
  let combined = [...allReports, ...mappedIncidents];
  combined.sort((a, b) => {
    const dateA = new Date(String(a.fecha).replace(/-/g, '/'));
    const dateB = new Date(String(b.fecha).replace(/-/g, '/'));
    return dateB - dateA;
  });

  const liveStoresRes = getLiveStoresForSession(ss, sessionObj);

  return {
    totalReports: allReports.length + incidentStats.total,
    pendingReports: openTotal + pendingTotal + incidentStats.abiertos + incidentStats.pendientes,
    recentReports: combined,
    incidentStats: incidentStats,
    launchStats: launchStats,
    tiendas: liveStoresRes.stores,
    hasLiveTiendas: liveStoresRes.hasSheet
  };
}

function getLaunchStatuses(ss, usuario, lanzamiento, session) {
  if (!session || !session.email) {
    return { success: false, message: 'Sesión no válida o caducada', error: 'Sesión no válida o caducada', code: 'SESSION_EXPIRED' };
  }
  const statuses = {};
  const isAdmin = isAdminSession(session);
  const effectiveUser = (!isAdmin && session && session.email) ? session.email : String(usuario || '').trim();
  const cleanUser = normalizeAuthStr(effectiveUser);
  const cleanLaunch = normalizeAuthStr(lanzamiento);
  const allowedStores = cleanUser ? getUserAllowedStoresMap(ss, session && !isAdmin ? session : cleanUser) : null;

  const isStoreAllowed = (storeName) => {
    if (!cleanUser) return true;
    return isStoreAllowedForUser(allowedStores, storeName, '');
  };

  // Archivos externos de Google Forms
  const idECI = '1jlKgfjJlA44bbPL-SJGqXrhBk0jiRZiJm277EIIEUXM';
  const idMAC = '1kbu29XSbzEzKS7TmC4gUwzP-8gpR98rhL2-YzKB-LGs';

  try {
    // 1. Leer Archivo ECI
    try {
      const ssECI = SpreadsheetApp.openById(idECI);
      const sheetECI = ssECI.getSheets()[0];
      if (sheetECI && sheetECI.getLastRow() >= 2) {
        const dataECI = sheetECI.getRange(2, 2, sheetECI.getLastRow() - 1, 1).getValues(); // Columna B (Tienda)
        dataECI.forEach(row => {
          const storeName = String(row[0] || '').trim();
          if (storeName && isStoreAllowed(storeName)) {
            statuses[storeName] = { estado: 'Realizado' };
          }
        });
      }
    } catch (e) {
      console.error("Error leyendo archivo ECI: " + e);
    }

    // 2. Leer Archivo MAC (MM, Alcampo, Carrefour)
    try {
      const ssMAC = SpreadsheetApp.openById(idMAC);
      const sheetMAC = ssMAC.getSheets()[0];
      if (sheetMAC && sheetMAC.getLastRow() >= 2) {
        const dataMAC = sheetMAC.getRange(2, 2, sheetMAC.getLastRow() - 1, 1).getValues(); // Columna B (Tienda)
        dataMAC.forEach(row => {
          const storeName = String(row[0] || '').trim();
          if (storeName && isStoreAllowed(storeName)) {
            statuses[storeName] = { estado: 'Realizado' };
          }
        });
      }
    } catch (e) {
      console.error("Error leyendo archivo MAC: " + e);
    }
  } catch (globalError) {
      console.error("Error global en getLaunchStatuses externos: " + globalError);
  }

  // Cruzar con 'Validaciones de Lanzamiento' filtrando por usuario y lanzamiento
  const valSheet = getSheetDefensive(ss, 'Validaciones de Lanzamiento');
  if (valSheet) {
    const valData = getFastValues(valSheet);
    if (valData.length > 1) {
      valData.shift();
      valData.forEach(r => {
        const rowUser = normalizeAuthStr(r[2]);
        const rowStore = String(r[4] || '').trim();
        const rowLaunch = normalizeAuthStr(r[12]);
        if (cleanUser && rowUser !== cleanUser && !isStoreAllowed(rowStore)) return;
        if (cleanLaunch && rowLaunch && rowLaunch !== cleanLaunch) return;
        if (rowStore) {
          statuses[rowStore] = {
            estado: String(r[6] || '').trim().toLowerCase() === 'error' ? 'Incidente' : 'Realizado',
            tienda: rowStore,
            cuenta: r[3] || '',
            lanzamiento: r[12] || '',
            valId: r[0] || ''
          };
        }
      });
    }
  }

  // Sobrescribir/Priorizar incidentes si hay fila abierta en incidencias
  const incSheet = getSheetDefensive(ss, 'Incidencias Lanzamientos');
  if (incSheet) {
    const data = getFastValues(incSheet);
    if (data.length > 1) {
      data.shift();
      data.forEach(r => {
        const rowUser = normalizeAuthStr(r[2]);
        const rowStore = String(r[4] || '').trim();
        const rowLaunch = normalizeAuthStr(r[12]);
        if (cleanUser && rowUser !== cleanUser && !isStoreAllowed(rowStore)) return;
        if (cleanLaunch && rowLaunch !== cleanLaunch) return;

        const statusInc = String(r[8] || '').trim().toLowerCase();
        // El flujo de incidencias de lanzamientos se mantiene independiente.
        if (statusInc.includes('abiert') || statusInc.includes('pendient')) {
          if (!statuses[rowStore]) {
            statuses[rowStore] = {
              tienda: rowStore,
              cuenta: r[3],
              lanzamiento: r[12]
            };
          }
          statuses[rowStore].estado = 'Incidente';
          statuses[rowStore].incId = r[0];
        }
      });
    }
  }

  return { success: true, statuses: statuses };
}

function handleSubmitReport(ss, data, session) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(CONFIG.LOCK_TIMEOUT);
    
    // 1. Datos maestros compartidos
    let cuenta = '';
    let rms = '';
    let owner = String(data.owner || '').trim();
    const storesSheet = getSheetDefensive(ss, 'Tiendas');
    if (storesSheet) {
      const storesData = getFastValues(storesSheet);
      storesData.shift(); 
    
      if (!owner) {
        const searchTienda = String(data.tienda || '').trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
        
        const storeRow = storesData.find(r => {
          const rowTienda = String(r[2] || '').trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
          return rowTienda === searchTienda;
        });
        
        if (storeRow) {
          rms = storeRow[0] || '';
          cuenta = storeRow[1] || '';
          owner = String(storeRow[3] || '').trim(); 
          if (!owner) owner = String(storeRow[4] || '').trim();
        }
      } else {
        const searchTienda = String(data.tienda || '').trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
        const storeRow = storesData.find(r => {
          const rowTienda = String(r[2] || '').trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
          return rowTienda === searchTienda;
        });
        if (storeRow) {
          rms = storeRow[0] || '';
          cuenta = storeRow[1] || '';
        }
      }
    }
  
    // Si encontramos un owner en Tiendas o vino desde frontend, lo usamos. Si no es admin, priorizamos sesión.
    if (!session || !session.email) {
      return { success: false, message: 'Sesión no válida o caducada', error: 'Sesión no válida o caducada', code: 'SESSION_EXPIRED' };
    }
    const isAdmin = isAdminSession(session);
    const allowedStores = !isAdmin ? getUserAllowedStoresMap(ss, session) : null;
    if (!isAdmin && !isStoreAllowedForUser(allowedStores, data.tienda, rms)) {
      return { success: false, message: 'No tienes permisos para reportar sobre esta tienda' };
    }
    const finalUser = isAdmin ? (owner || data.usuario || (session ? session.email : '')) : (owner || session.email || '');
    let now = new Date();
    if (data.updateId && data.originalFecha) {
      const parsedOrig = new Date(String(data.originalFecha).replace(/-/g, '/'));
      if (!isNaN(parsedOrig.getTime())) {
        now = parsedOrig;
      }
    }
    const finalPhotos = Array.isArray(data.photos) ? data.photos.join('\n') : (data.photos || '');
    
    const isFurniture = String(data.categoria).toLowerCase() === 'mobiliario';
    const isScreen = String(data.categoria).toLowerCase() === 'pantalla digital';
    const isLona = String(data.categoria).toLowerCase() === 'lona' || String(data.categoria).toLowerCase() === 'lonas';
    const updateId = data.updateId || '';
    
    // LOGICA DE EDICIÓN: Si estamos editando, verificar propiedad antes de borrar el rastro previo
    if (updateId) {
      Logger.log("🛠️ [EDIT MODE] Intentando sobreescribir reporte ID: " + updateId);
      const sheetNames = ['Reporte mobiliario', 'Reporte dispositivo', 'Reporte Pantalla', 'Reportes Lonas'];
      const searchId = String(updateId).trim().toUpperCase();
      if (!isAdmin && searchId !== '') {
        const sessEmail = normalizeAuthStr(session.email);
        for (let sIdx = 0; sIdx < sheetNames.length; sIdx++) {
          const sn = sheetNames[sIdx];
          const sh = getSheetDefensive(ss, sn);
          if (!sh) continue;
          const vals = getFastValues(sh);
          const isDevSheet = (sn === 'Reporte dispositivo');
          const colUser = isDevSheet ? 3 : 2;
          const colTienda = isDevSheet ? 5 : 4;
          for (let i = 1; i < vals.length; i++) {
            const rowId = String(vals[i][0] || '').trim().toUpperCase();
            if (rowId === searchId) {
              const rowUser = normalizeAuthStr(vals[i][colUser]);
              const rowTienda = vals[i][colTienda];
              if (rowUser !== sessEmail && !isStoreAllowedForUser(allowedStores, rowTienda, '')) {
                return { success: false, message: 'No tienes permisos para sobrescribir este reporte' };
              }
            }
          }
        }
      }
      sheetNames.forEach(sn => {
        const sh = getSheetDefensive(ss, sn);
        if (sh) {
          const vals = getFastValues(sh);
          let countDeleted = 0;
          // Recorrer del revés para borrar filas de forma segura sin mover índices de las que quedan arriba
          for (let i = vals.length - 1; i >= 1; i--) {
            const rowId = String(vals[i][0] || '').trim().toUpperCase();
            if (rowId === searchId && searchId !== "") {
              sh.deleteRow(i + 1);
              countDeleted++;
            }
          }
          if (countDeleted > 0) {
            Logger.log("✅ Filas borradas en '" + sn + "': " + countDeleted);
          }
        }
      });
    }
    
    // Mantenemos el ID original si estamos editando, sino generamos uno nuevo
    const finalId = updateId || generateUUID(isFurniture ? 'REP_M' : (isScreen ? 'REP_P' : (isLona ? 'REP_L' : 'REP_D')));
    
    const formulaTiempo = '';

    if (isFurniture) {
      const sheet = getSheetDefensive(ss, 'Reporte mobiliario');
      if (!sheet) return { success: false, message: 'Hoja "Reporte mobiliario" no encontrada' };
      
      const alarmadoList = (data.motivo === 'ALARMADO' && Array.isArray(data.dispositivos)) ? data.dispositivos : null;
      
      if (alarmadoList && alarmadoList.length > 0) {
        alarmadoList.forEach(item => {
          const row = [
            finalId,
            now,
            finalUser,
            cuenta,
            data.tienda || '',
            rms,
            data.categoria,
            data.subcategoria || '',
            data.enviar || '',  
            data.motivo || '',
            item.modelo || '',
            item.codigoDispositivo || '',
            item.cantidad || '',
            data.descripcion || '',
            data.estado || 'Abierta',
            '', // Fecha Cierre
            formulaTiempo,
            finalPhotos
          ];
          sheet.appendRow(row);
        });
      } else {
        const row = [
          finalId,
          now,
          finalUser,
          cuenta,
          data.tienda || '',
          rms,
          data.categoria,
          data.subcategoria || '',
          data.enviar || '',  
          data.motivo || '',
          data.modelo || '',
          data.codigoDispositivo || '',
          data.cantidad || '',
          data.descripcion || '',
          data.estado || 'Abierta',
          '', // Fecha Cierre
          formulaTiempo,
          finalPhotos
        ];
        sheet.appendRow(row);
      }
      
    } else if (isScreen) {
      const sheet = getSheetDefensive(ss, 'Reporte Pantalla');
      if (!sheet) return { success: false, message: 'Hoja "Reporte Pantalla" no encontrada' };
      
      const row = [
        finalId,                 // 1. ID
        now,                     // 2. Fecha
        finalUser,               // 3. Usuario
        cuenta,                  // 4. Cuenta
        data.tienda || '',       // 5. Tienda
        rms,                     // 6. Código RMS
        data.categoria,          // 7. Categoría
        data.descripcion || '',  // 8. Comentario
        data.estado || 'Abierta',// 9. Estado
        '',                      // 10. Fecha Cierre
        formulaTiempo || 0,      // 11. Tiempo
        finalPhotos              // 12. Fotos
      ];
      sheet.appendRow(row);
      
    } else if (isLona) {
      const sheet = getSheetDefensive(ss, 'Reportes Lonas');
      if (!sheet) return { success: false, message: 'Hoja "Reportes Lonas" no encontrada' };
      
      const lonaList = data.dispositivos || [];
      if (lonaList.length === 0) return { success: false, message: 'No se seleccionaron modelos de lona.' };
      
      lonaList.forEach(item => {
        const row = [
          finalId,                 // 1. ID
          now,                     // 2. Fecha
          finalUser,               // 3. Usuario
          cuenta,                  // 4. Cuenta
          data.tienda || '',       // 5. Tienda
          rms,                     // 6. Código RMS
          data.categoria,          // 7. Categoría
          data.tipologia || '',    // 8. Tipología
          data.motivo || '',       // 9. Motivo
          item.modelo || '',       // 10. Modelo
          item.codigoDispositivo || '', // 11. Código Dispositivo
          item.cantidad || 1,      // 12. Cantidad
          data.enviar || '',       // 13. Enviar
          data.descripcion || '',  // 14. Comentario
          data.estado || 'Abierta',// 15. Estado
          '',                      // 16. Fecha Cierre
          formulaTiempo || 0,      // 17. Tiempo
          finalPhotos              // 18. Fotos
        ];
        sheet.appendRow(row);
      });
      
    } else {
      const sheet = getSheetDefensive(ss, 'Reporte dispositivo');
      if (!sheet) return { success: false, message: 'Hoja "Reporte dispositivo" no encontrada' };
      
      const deviceList = data.dispositivos || [];
      if (deviceList.length === 0) return { success: false, message: 'No se seleccionaron dispositivos.' };
      
      deviceList.forEach(item => {
        const row = [
          finalId,
          now,
          item.tipoReporte || '',
          finalUser,
          cuenta,
          data.tienda || '',
          rms,
          data.categoria,
          data.tipologia || '',
          item.modelo || '',
          item.codigoDispositivo || '',
          item.cantidad || 1,
          data.subcategoria || '',
          data.enviar || '', 
          data.motivo || '',
          data.descripcion || '',
          data.estado || 'Abierta',
          '', // Fecha Cierre
          formulaTiempo,
          finalPhotos
        ];
        sheet.appendRow(row);
      });
    }
    
    return { success: true };
  } catch (e) {
    return { success: false, message: 'Error (Lock/Write): ' + e.toString() };
  } finally {
    lock.releaseLock();
  }
}

function handleSubmitCustomLaunchForm(mainSs, data, session) {
  if (!session || !session.email) {
    return { success: false, message: 'Sesión no válida o caducada', error: 'Sesión no válida o caducada', code: 'SESSION_EXPIRED' };
  }
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(CONFIG.LOCK_TIMEOUT);

    const isAdmin = isAdminSession(session);
    if (!isAdmin) {
      const allowedStores = getUserAllowedStoresMap(mainSs, session);
      if (!isStoreAllowedForUser(allowedStores, data.tienda, data.rms)) {
        return { success: false, message: 'No tienes permisos para enviar lanzamientos de esta tienda', error: 'No tienes permisos para enviar lanzamientos de esta tienda' };
      }
      data = Object.assign({}, data, { usuario: session.email });
    }

    const cuenta = normalizeAuthStr(data.cuenta).toUpperCase();
    const isEci = (cuenta === 'ECI' || cuenta === 'EL CORTE INGLES');
    const targetSsId = isEci
      ? '1jlKgfjJlA44bbPL-SJGqXrhBk0jiRZiJm277EIIEUXM'
      : '1kbu29XSbzEzKS7TmC4gUwzP-8gpR98rhL2-YzKB-LGs';

    const targetSs = SpreadsheetApp.openById(targetSsId);
    const targetSheet = targetSs.getSheets()[0];
    if (!targetSheet) throw new Error("Hoja de respuestas no encontrada en el destino.");

    const timestamp = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), "dd/MM/yyyy HH:mm:ss");

    let rowData = [];
    if (isEci) {
      rowData = [
        timestamp,
        data.tienda,
        data.q_lampara,
        data.q_ldu,
        data.q_dummy,
        data.q_eco,
        data.q_filmina,
        data.q_lonas,
        data.q_wall,
        data.q_column,
        data.q_fichas,
        data.q_incidencias,
        data.q_escalerilla || 'No aplica', // 13. Has implantado la escalerilla
        data.photos, // 14. Sube fotos completas
        '' // 15. Foto de la escalerilla (dejamos vacío por ahora ya que se suben juntas)
      ];
    } else {
      rowData = [
        timestamp,
        data.tienda,
        data.q_lampara,
        data.q_ldu,
        data.q_dummy,
        data.q_eco,
        data.q_filmina,
        data.q_lonas,
        data.q_wall,
        data.q_column,
        data.q_fichas,
        data.q_incidencias,
        data.photos // 13. Sube fotos
      ];
    }

    targetSheet.appendRow(rowData);

    return { success: true };
  } catch(e) {
    return { success: false, message: e.message, error: e.message };
  } finally {
    lock.releaseLock();
  }
}

function handleSubmitLaunchChecklist(ss, data, session) {
  if (!session || !session.email) {
    return { success: false, message: 'Sesión no válida o caducada', error: 'Sesión no válida o caducada', code: 'SESSION_EXPIRED' };
  }
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(CONFIG.LOCK_TIMEOUT);

    const isAdmin = isAdminSession(session);
    if (!isAdmin) {
      const allowedStores = getUserAllowedStoresMap(ss, session);
      if (!isStoreAllowedForUser(allowedStores, data.tienda, data.rms)) {
        return { success: false, message: 'No tienes permisos para enviar lanzamientos de esta tienda', error: 'No tienes permisos para enviar lanzamientos de esta tienda' };
      }
      data = Object.assign({}, data, { usuario: session.email });
    }

    const valSheet = getSheetDefensive(ss, 'Validaciones de Lanzamiento');
    const incSheet = getSheetDefensive(ss, 'Incidencias Lanzamientos');

    // Buscar el dueño (USUARIO) de la Tienda en la hoja 'Tiendas'
    let owner = '';
    const storesSheet = getSheetDefensive(ss, 'Tiendas');
    if (storesSheet) {
      const storesData = getFastValues(storesSheet);
      storesData.shift(); // remover cabecera
      const storeRow = storesData.find(r => String(r[2]).trim().toLowerCase() === String(data.tienda).trim().toLowerCase());
      if (storeRow) {
        owner = storeRow[3] || ''; // Columna D: USUARIO asignado a la tienda
      }
    }

    const finalUser = isAdmin ? (owner || data.usuario || (session && session.email) || '') : session.email;
    
    // 1. Fila para Validaciones de Lanzamiento (9 columnas):
    // ID (0), Fecha (1), Columna C: Usuario (2), Cuenta (3), Tienda (4), Código RMS (5), ¿Instalación OK? (6), Comentario (7), Fotos (8)
    const valRow = [
      generateUUID('VAL'),                      // ID (0)
      new Date(),                               // Fecha (1)
      finalUser,                                // Usuario (dueño de la tienda) (2)
      data.cuenta || '',                        // Cuenta (3)
      data.tienda || '',                        // Tienda (4)
      data.rms || '',                           // Código RMS (5)
      data.instalacionOk ? 'OK' : 'Error',      // ¿Instalación OK? (6)
      data.descripcion || '',                   // Comentario (7)
      Array.isArray(data.photos) ? data.photos.join('\n') : (data.photos || ''), // Fotos (8)
      '',                                       // (9)
      '',                                       // (10)
      '',                                       // (11)
      data.lanzamiento || ''                    // Lanzamiento (12)
    ];
    
    // 2. Fila para Incidencias Lanzamientos (13 columnas):
    // ID (0), Fecha (1), Usuario (2), Cuenta (3), Tienda (4), Código RMS (5), Ruta Incidencia (6), Comentario (7), Estado (8), Tiempo (9), Fotos (10), Lanzamiento (12)
    const formulaTiempo = '';

    const incRow = [
      generateUUID('INC'),                      
      new Date(),                               
      finalUser,                                
      data.cuenta || '',                        
      data.tienda || '',                        
      data.rms || '',                           
      data.incidentPath || '',                  
      data.descripcion || '',                   
      'Abierta',                                
      formulaTiempo,
      Array.isArray(data.photos) ? data.photos.join('\n') : (data.photos || ''), 
      '',                                       
      data.lanzamiento || ''                    
    ];
    
    if (valSheet) valSheet.appendRow(valRow);
    if (data.isIncident && incSheet) incSheet.appendRow(incRow);
    
    return { success: true };
  } catch (e) {
    return { success: false, message: 'Error (Lock/Write): ' + e.toString() };
  } finally {
    lock.releaseLock();
  }
}

function handleFileUpload(data) {
  try {
    const folder = DriveApp.getFolderById(CONFIG.DRIVE_FOLDER_ID);
    const blob = Utilities.newBlob(Utilities.base64Decode(data.base64), data.mimeType, data.fileName);
    const file = folder.createFile(blob);
    
    const fileSize = file.getSize();
    Logger.log("📁 [FILE UPLOAD] Archivo creado con éxito: '" + data.fileName + "' (" + fileSize + " bytes) en ID: " + file.getId());
    
    let sharingWarning = "";
    // Intento defensivo de compartir por políticas de dominio corporativo (Salesland)
    try {
      file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
      Logger.log("✅ Compartido públicamente: Anyone with link.");
    } catch (sharingError) {
      try {
        file.setSharing(DriveApp.Access.DOMAIN_WITH_LINK, DriveApp.Permission.VIEW);
        Logger.log("⚠️ Bloqueo Público. Compartido en dominio corporativo: Domain with link.");
      } catch (domError) {
        sharingWarning = "POLITICA_BLOQUEADA: El administrador de Google Workspace restringe el compartido externo de archivos programáticamente.";
        Logger.log("🚨 ERROR CRÍTICO COMPARTIDO: " + sharingWarning);
      }
    }
    
    return { 
      success: true, 
      url: file.getUrl(),
      fileId: file.getId(),
      size: fileSize,
      warning: sharingWarning
    };
  } catch (e) {
    Logger.log("❌ ERROR en handleFileUpload: " + e.toString());
    const errMsg = e.toString();
    return { success: false, message: errMsg, error: errMsg };
  }
}

// ==================================================
// UTILITY: Convertir contraseñas a SHA-256
// Ejecuta esta función manualmente desde Apps Script 
// para encriptar las contraseñas actuales de la hoja Usuarios.
// ==================================================
function hashAllPasswords() {
  const ss = SpreadsheetApp.openById(CONFIG.SS_ID);
  const sheet = getSheetDefensive(ss, 'Usuarios');
  if (!sheet) return;
  
  const data = getFastValues(sheet);
  for (let i = 1; i < data.length; i++) {
    const plainPass = String(data[i][1] || '').trim();
    // Solo hashea si la contraseña no parece estar ya hasheada (un hash SHA-256 tiene 64 caracteres)
    if (plainPass && plainPass.length < 60) {
      const rawHash = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, plainPass);
      let txtHash = '';
      for (let j = 0; j < rawHash.length; j++) {
        let hashVal = rawHash[j];
        if (hashVal < 0) {
          hashVal += 256;
        }
        if (hashVal.toString(16).length == 1) {
          txtHash += '0';
        }
        txtHash += hashVal.toString(16);
      }
      // Sobrescribe la columna B (índice 2 en formato R1C1) con el Hash
      sheet.getRange(i + 1, 2).setValue(txtHash);
    }
  }
}

// Ejecutar una única vez desde Apps Script después de desplegar esta versión.
// Solo modifica las columnas Estado de los cuatro reportes; no toca mensajes
// ni el flujo independiente de lanzamientos.
function migrateIncidentStatuses() {
  const ss = SpreadsheetApp.openById(CONFIG.SS_ID);
  const targets = [
    ['Reporte mobiliario', 15],
    ['Reporte dispositivo', 17],
    ['Reporte Pantalla', 9],
    ['Reportes Lonas', 15]
  ];
  let updated = 0;
  const details = {};

  targets.forEach(([sheetName, statusColumn]) => {
    const sheet = getSheetDefensive(ss, sheetName);
    if (!sheet || sheet.getLastRow() < 2) return;
    const range = sheet.getRange(2, statusColumn, sheet.getLastRow() - 1, 1);
    const values = range.getValues();
    let changed = 0;
    values.forEach(row => {
      const status = String(row[0] || '').trim().toLowerCase();
      if (status === 'pendiente') {
        row[0] = 'Gestionado';
        changed++;
      } else if (status === 'cerrado' || status === 'cerrada') {
        // El flujo ya no contempla "Cerrado"; sus incidencias finalizadas
        // pasan al estado final único, "Solucionado".
        row[0] = 'Solucionado';
        changed++;
      }
    });
    if (changed) range.setValues(values);
    details[sheetName] = changed;
    updated += changed;
  });

  return { success: true, updated: updated, details: details };
}

function getDiagnostics(ss) {
  const sheets = ss.getSheets();
  const info = {};
  sheets.forEach(s => {
    const name = s.getName();
    const normName = normalizeAuthStr(name);
    const data = getFastValues(s);
    const isSensitive = normName === 'usuarios' || normName === 'mensajes';
    info[name] = {
      totalRows: data.length,
      columnsCount: data[0] ? data[0].length : 0,
      headers: data[0] || [],
      firstRow: isSensitive ? '[REDACTED]' : (data[1] || [])
    };
  });
  return { success: true, sheets: info };
}

function resolveIncident(ss, data, session) {
  if (!session || !session.email) {
    return { success: false, message: 'Sesión no válida o caducada', error: 'Sesión no válida o caducada', code: 'SESSION_EXPIRED' };
  }
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(15000);

    const id = data.id;
    const status = String(data.estado || data.status || 'Solucionado').trim();
    const isAdmin = isAdminSession(session);
    if (!['Abierta', 'Gestionado', 'Solucionado'].includes(status)) {
      const invalidMsg = 'Estado de incidencia no válido';
      return { success: false, message: invalidMsg, error: invalidMsg };
    }
    if (status === 'Gestionado' && !isAdmin) {
      const adminOnlyMsg = 'Solo un administrador puede marcar una incidencia como gestionada';
      return { success: false, message: adminOnlyMsg, error: adminOnlyMsg };
    }

    const allowedStores = !isAdmin ? getUserAllowedStoresMap(ss, session) : null;
    const sessionEmail = normalizeAuthStr(session.email);
    const canModifyRow = (rowUser, rowStore) => {
      if (isAdmin) return true;
      return Boolean((sessionEmail && matchesIdentity(rowUser, sessionEmail)) || isStoreAllowedForUser(allowedStores, rowStore, ''));
    };
    const deniedMsg = 'Sin permisos para modificar esta incidencia';

    const newPhotos = Array.isArray(data.photos) ? data.photos.join('\n') : (data.photos || '');

    function calculateDaysFromDate(dateVal) {
      if (!dateVal) return 0;
      const d = new Date(dateVal);
      if (isNaN(d.getTime())) return 0;
      return Math.floor(Math.abs(Date.now() - d.getTime()) / (1000 * 60 * 60 * 24));
    }

    // 1. Buscar en pestaña 'Reporte mobiliario'
    const mobSheet = getSheetDefensive(ss, 'Reporte mobiliario');
    if (mobSheet) {
      const reports = getFastValues(mobSheet);
      for (let i = 1; i < reports.length; i++) {
        if (String(reports[i][0]).trim() === String(id).trim()) {
          if (!canModifyRow(reports[i][2], reports[i][4])) {
            return { success: false, message: deniedMsg, error: deniedMsg };
          }
          mobSheet.getRange(i + 1, 15).setValue(status); // Columna O (índice 14) es Estado
          if (status === 'Solucionado') {
            mobSheet.getRange(i + 1, 16).setValue(Utilities.formatDate(new Date(), ss.getSpreadsheetTimeZone() || "GMT", "yyyy-MM-dd HH:mm:ss")); // Columna P (índice 15) es Fecha Cierre
            mobSheet.getRange(i + 1, 17).setValue(calculateDaysFromDate(reports[i][1])); // Columna Q (índice 16) es Tiempo
          } else {
            mobSheet.getRange(i + 1, 16).setValue('');
            mobSheet.getRange(i + 1, 17).setValue('');
          }
          if (newPhotos) {
            const oldPhotos = reports[i][17] || ''; // Columna R (índice 17) es Fotos
            const combinedPhotos = oldPhotos ? oldPhotos + '\n' + newPhotos : newPhotos;
            mobSheet.getRange(i + 1, 18).setValue(combinedPhotos);
          }
          return { success: true };
        }
      }
    }

    // 2. Buscar en pestaña 'Reporte dispositivo'
    const devSheet = getSheetDefensive(ss, 'Reporte dispositivo');
    if (devSheet) {
      const reports = getFastValues(devSheet);
      let foundAny = false;
      for (let i = 1; i < reports.length; i++) {
        if (String(reports[i][0]).trim() === String(id).trim()) {
          if (!canModifyRow(reports[i][3], reports[i][5])) {
            return { success: false, message: deniedMsg, error: deniedMsg };
          }
          foundAny = true;
          devSheet.getRange(i + 1, 17).setValue(status); // Columna Q (índice 16) es Estado
          if (status === 'Solucionado') {
            devSheet.getRange(i + 1, 18).setValue(Utilities.formatDate(new Date(), ss.getSpreadsheetTimeZone() || "GMT", "yyyy-MM-dd HH:mm:ss")); // Columna R (índice 17) es Fecha Cierre
            devSheet.getRange(i + 1, 19).setValue(calculateDaysFromDate(reports[i][1])); // Columna S (índice 18) es Tiempo
          } else {
            devSheet.getRange(i + 1, 18).setValue('');
            devSheet.getRange(i + 1, 19).setValue('');
          }
          if (newPhotos) {
            const oldPhotos = reports[i][19] || ''; // Columna T (índice 19) es Fotos
            const combinedPhotos = oldPhotos ? oldPhotos + '\n' + newPhotos : newPhotos;
            devSheet.getRange(i + 1, 20).setValue(combinedPhotos);
          }
        }
      }
      if (foundAny) return { success: true };
    }

    // 3. Buscar en pestaña 'Reportes Lonas'
    const lonaSheet = getSheetDefensive(ss, 'Reportes Lonas');
    if (lonaSheet) {
      const reports = getFastValues(lonaSheet);
      let foundAny = false;
      for (let i = 1; i < reports.length; i++) {
        if (String(reports[i][0]).trim() === String(id).trim()) {
          if (!canModifyRow(reports[i][2], reports[i][4])) {
            return { success: false, message: deniedMsg, error: deniedMsg };
          }
          foundAny = true;
          lonaSheet.getRange(i + 1, 15).setValue(status); // Columna O (índice 14) es Estado
          if (status === 'Solucionado') {
            lonaSheet.getRange(i + 1, 16).setValue(Utilities.formatDate(new Date(), ss.getSpreadsheetTimeZone() || "GMT", "yyyy-MM-dd HH:mm:ss")); // Columna P (índice 15) es Fecha Cierre
            lonaSheet.getRange(i + 1, 17).setValue(calculateDaysFromDate(reports[i][1])); // Columna Q (índice 16) es Tiempo
          } else {
            lonaSheet.getRange(i + 1, 16).setValue('');
            lonaSheet.getRange(i + 1, 17).setValue('');
          }
          if (newPhotos) {
            const oldPhotos = reports[i][17] || ''; // Columna R (índice 17) es Fotos
            const combinedPhotos = oldPhotos ? oldPhotos + '\n' + newPhotos : newPhotos;
            lonaSheet.getRange(i + 1, 18).setValue(combinedPhotos);
          }
        }
      }
      if (foundAny) return { success: true };
    }

    // 4. Buscar en pestaña 'Reporte Pantalla'
    const screenSheet = getSheetDefensive(ss, 'Reporte Pantalla');
    if (screenSheet) {
      const reports = getFastValues(screenSheet);
      let foundAny = false;
      for (let i = 1; i < reports.length; i++) {
        if (String(reports[i][0]).trim() === String(id).trim()) {
          if (!canModifyRow(reports[i][2], reports[i][4])) {
            return { success: false, message: deniedMsg, error: deniedMsg };
          }
          foundAny = true;
          screenSheet.getRange(i + 1, 9).setValue(status); // Columna I (índice 8) es Estado
          if (status === 'Solucionado') {
            screenSheet.getRange(i + 1, 10).setValue(Utilities.formatDate(new Date(), ss.getSpreadsheetTimeZone() || "GMT", "yyyy-MM-dd HH:mm:ss")); // Columna J (índice 9) es Fecha Cierre
            screenSheet.getRange(i + 1, 11).setValue(calculateDaysFromDate(reports[i][1])); // Columna K (índice 10) es Tiempo
          } else {
            screenSheet.getRange(i + 1, 10).setValue('');
            screenSheet.getRange(i + 1, 11).setValue('');
          }
          if (newPhotos) {
            const oldPhotos = reports[i][11] || ''; // Columna L (índice 11) es Fotos
            const combinedPhotos = oldPhotos ? oldPhotos + '\n' + newPhotos : newPhotos;
            screenSheet.getRange(i + 1, 12).setValue(combinedPhotos);
          }
        }
      }
      if (foundAny) return { success: true };
    }

    // 5. Buscar en pestaña 'Incidencias Lanzamientos'
    const incSheet = getSheetDefensive(ss, 'Incidencias Lanzamientos');
    if (incSheet) {
      const incs = getFastValues(incSheet);
      for (let i = 1; i < incs.length; i++) {
        if (String(incs[i][0]).trim() === String(id).trim()) {
          if (!canModifyRow(incs[i][2], incs[i][4])) {
            return { success: false, message: deniedMsg, error: deniedMsg };
          }
          incSheet.getRange(i + 1, 9).setValue(status); // Columna I (índice 8) es Estado
          if (status === 'Solucionado') {
            incSheet.getRange(i + 1, 10).setValue(calculateDaysFromDate(incs[i][1])); // Congelar tiempo
          } else {
            incSheet.getRange(i + 1, 10).setValue('');
          }
          if (newPhotos) {
            const oldPhotos = incs[i][10] || ''; // Columna K (índice 10) es Fotos
            const combinedPhotos = oldPhotos ? oldPhotos + '\n' + newPhotos : newPhotos;
            incSheet.getRange(i + 1, 11).setValue(combinedPhotos);
          }
          return { success: true };
        }
      }
    }

    const notFoundMsg = 'ID de reporte no encontrado';
    return { success: false, message: notFoundMsg, error: notFoundMsg };
  } catch (e) {
    const errMsg = e.toString();
    return { success: false, message: errMsg, error: errMsg };
  } finally {
    try { lock.releaseLock(); } catch (e) {}
  }
}

/**
 * DISPARADOR AUTOMÁTICO DE HOJA DE CÁLCULO (Google Sheets onEdit)
 * Se ejecuta automáticamente cada vez que un usuario edita manualmente una celda en Google Sheets / Excel.
 * Automatiza el registro de Fecha Cierre y el recálculo de Tiempo.
 */
function onEdit(e) {
  if (!e || !e.range) return;
  const sheet = e.range.getSheet();
  const sheetName = sheet.getName();
  
  let colEstado = -1;
  let colFechaCierre = -1;
  let colTiempo = -1;
  let colFecha = 2; // Columna B es Fecha en todas
  
  if (sheetName === 'Reporte mobiliario' || sheetName === 'Reportes Lonas') {
    colEstado = 15;      // Col O
    colFechaCierre = 16;  // Col P
    colTiempo = 17;       // Col Q
  } else if (sheetName === 'Reporte dispositivo') {
    colEstado = 17;      // Col Q
    colFechaCierre = 18;  // Col R
    colTiempo = 19;       // Col S
  } else if (sheetName === 'Reporte Pantalla') {
    colEstado = 9;       // Col I
    colFechaCierre = 10;  // Col J
    colTiempo = 11;      // Col K
  } else {
    return; // No es una de las hojas de reportes
  }
  
  const startRow = e.range.getRow();
  const numRows = e.range.getNumRows();
  const startCol = e.range.getColumn();
  const numCols = e.range.getNumColumns();
  const endRow = startRow + numRows - 1;
  const endCol = startCol + numCols - 1;
  
  const tz = sheet.getParent().getSpreadsheetTimeZone() || "GMT";
  
  for (let r = Math.max(2, startRow); r <= endRow; r++) {
    // Caso 1: El usuario editó la columna de Estado
    if (startCol <= colEstado && endCol >= colEstado) {
      const val = String(sheet.getRange(r, colEstado).getValue() || '').trim().toLowerCase();
      const isClosed = (val === 'solucionado' || val === 'cerrado' || val === 'cerrada');
      
      if (isClosed) {
        // Si la fecha de cierre está vacía, poner fecha/hora actual
        const currentFechaCierre = sheet.getRange(r, colFechaCierre).getValue();
        const closeDate = currentFechaCierre ? new Date(currentFechaCierre) : new Date();
        if (!currentFechaCierre) {
          sheet.getRange(r, colFechaCierre).setValue(Utilities.formatDate(closeDate, tz, "yyyy-MM-dd HH:mm:ss"));
        }
        // Calcular días transcurridos entre Columna 2 (Fecha) y closeDate
        const fechaCreacion = sheet.getRange(r, colFecha).getValue();
        if (fechaCreacion) {
          const dCreacion = new Date(fechaCreacion);
          if (!isNaN(dCreacion.getTime())) {
            const diffDays = Math.max(0, Math.floor(Math.abs(closeDate.getTime() - dCreacion.getTime()) / (1000 * 60 * 60 * 24)));
            sheet.getRange(r, colTiempo).setValue(diffDays);
          }
        }
      } else if (val === 'abierta' || val === 'abierto' || val === 'gestionado') {
        // Reabierto: Limpiar fecha de cierre y tiempo congelado
        sheet.getRange(r, colFechaCierre).setValue('');
        sheet.getRange(r, colTiempo).setValue('');
      }
    }
    
    // Caso 2: El usuario editó manualmente la columna de Fecha Cierre
    if (startCol <= colFechaCierre && endCol >= colFechaCierre) {
      const cierreVal = sheet.getRange(r, colFechaCierre).getValue();
      if (cierreVal) {
        const dCierre = new Date(cierreVal);
        const fechaCreacion = sheet.getRange(r, colFecha).getValue();
        if (fechaCreacion && !isNaN(dCierre.getTime())) {
          const dCreacion = new Date(fechaCreacion);
          if (!isNaN(dCreacion.getTime())) {
            const diffDays = Math.max(0, Math.floor(Math.abs(dCierre.getTime() - dCreacion.getTime()) / (1000 * 60 * 60 * 24)));
            sheet.getRange(r, colTiempo).setValue(diffDays);
          }
        }
      }
    }
  }
}

/**
 * Utilidad para recalcular masivamente todas las incidencias 'Solucionado' existentes
 * en las 4 hojas que tengan Fecha Cierre o Tiempo vacío.
 */
function recalculateAllClosedReports() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheetsConfig = [
    { name: 'Reporte mobiliario', colEstado: 15, colFechaCierre: 16, colTiempo: 17, colFecha: 2 },
    { name: 'Reporte dispositivo', colEstado: 17, colFechaCierre: 18, colTiempo: 19, colFecha: 2 },
    { name: 'Reporte Pantalla', colEstado: 9, colFechaCierre: 10, colTiempo: 11, colFecha: 2 },
    { name: 'Reportes Lonas', colEstado: 15, colFechaCierre: 16, colTiempo: 17, colFecha: 2 }
  ];
  
  const tz = ss.getSpreadsheetTimeZone() || "GMT";
  let countUpdated = 0;
  
  sheetsConfig.forEach(cfg => {
    const sh = ss.getSheetByName(cfg.name);
    if (!sh) return;
    const data = sh.getDataRange().getValues();
    for (let i = 1; i < data.length; i++) {
      const row = data[i];
      const est = String(row[cfg.colEstado - 1] || '').trim().toLowerCase();
      if (est === 'solucionado' || est === 'cerrado' || est === 'cerrada') {
        let fCierre = row[cfg.colFechaCierre - 1];
        let dCierre = fCierre ? new Date(fCierre) : new Date();
        if (!fCierre) {
          fCierre = Utilities.formatDate(dCierre, tz, "yyyy-MM-dd HH:mm:ss");
          sh.getRange(i + 1, cfg.colFechaCierre).setValue(fCierre);
        }
        const fCreacion = row[cfg.colFecha - 1];
        if (fCreacion) {
          const dCreacion = new Date(fCreacion);
          if (!isNaN(dCreacion.getTime()) && !isNaN(dCierre.getTime())) {
            const diffDays = Math.max(0, Math.floor(Math.abs(dCierre.getTime() - dCreacion.getTime()) / (1000 * 60 * 60 * 24)));
            sh.getRange(i + 1, cfg.colTiempo).setValue(diffDays);
            countUpdated++;
          }
        }
      }
    }
  });
  Logger.log("✅ Recálculo completado: " + countUpdated + " reportes actualizados.");
  return countUpdated;
}

/**
 * Borra una validación de la hoja de excel por ID.
 */
function deleteLaunchValidation(ss, id) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(CONFIG.LOCK_TIMEOUT);
    const sheet = getSheetDefensive(ss, 'Validaciones de Lanzamiento');
    if (!sheet) return { success: false, message: 'Hoja no encontrada', error: 'Hoja no encontrada' };

    const data = getFastValues(sheet);
    for (let i = 1; i < data.length; i++) {
      if (String(data[i][0]) === String(id)) {
        sheet.deleteRow(i + 1);
        return { success: true };
      }
    }
    const notFound = 'ID no encontrado en validaciones.';
    return { success: false, message: notFound, error: notFound };
  } catch (e) {
    const errMsg = e.toString();
    return { success: false, message: errMsg, error: errMsg };
  } finally {
    lock.releaseLock();
  }
}

/**
 * Actualiza un registro de validación (Comentario, Fotos, Estado).
 */
function updateLaunchValidation(ss, data) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(CONFIG.LOCK_TIMEOUT);
    const sheet = getSheetDefensive(ss, 'Validaciones de Lanzamiento');
    if (!sheet) return { success: false, message: 'Hoja no encontrada', error: 'Hoja no encontrada' };

    const sheetData = getFastValues(sheet);
    for (let i = 1; i < sheetData.length; i++) {
      if (String(sheetData[i][0]) === String(data.id)) {
        // Si envían fotos, las sobrescribimos o anexamos? Asumo sobrescribir para esta edición
        if (data.fotos) sheet.getRange(i + 1, 9).setValue(data.fotos); // Col I (índice 8)
        if (data.comentario !== undefined) sheet.getRange(i + 1, 8).setValue(data.comentario); // Col H (índice 7)

        // Actualizar Instalación OK status (Columna G -> Indice 6)
        if (data.instalacionOk) sheet.getRange(i + 1, 7).setValue(data.instalacionOk); // 'OK' o 'Error'

        return { success: true };
      }
    }
    const notFound = 'ID no encontrado para actualizar.';
    return { success: false, message: notFound, error: notFound };
  } catch (e) {
    const errMsg = e.toString();
    return { success: false, message: errMsg, error: errMsg };
  } finally {
    lock.releaseLock();
  }
}

/**
 * Borra permanentemente un reporte de la hoja correspondiente por su ID
 */
function deleteReport(ss, id, session) {
  if (!id) return { success: false, message: 'ID requerido', error: 'ID requerido' };
  if (!session || !session.email) {
    return { success: false, message: 'Sesión no válida o caducada', error: 'Sesión no válida o caducada', code: 'SESSION_EXPIRED' };
  }
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(CONFIG.LOCK_TIMEOUT);
    const isAdmin = isAdminSession(session);
    const allowedStores = !isAdmin ? getUserAllowedStoresMap(ss, session) : null;
    const sessEmail = normalizeAuthStr(session.email);
    const sheetsConfig = [
      { name: 'Reporte mobiliario', colUser: 2, colTienda: 4, colEstado: 14 },
      { name: 'Reporte dispositivo', colUser: 3, colTienda: 5, colEstado: 16 },
      { name: 'Reporte Pantalla', colUser: 2, colTienda: 4, colEstado: 8 },
      { name: 'Reportes Lonas', colUser: 2, colTienda: 4, colEstado: 14 },
      { name: 'Incidencias Lanzamientos', colUser: 2, colTienda: 4, colEstado: 8 }
    ];
    let deletedAny = false;
    for (let sIdx = 0; sIdx < sheetsConfig.length; sIdx++) {
      const cfg = sheetsConfig[sIdx];
      const sheet = getSheetDefensive(ss, cfg.name);
      if (!sheet) continue;
      const vals = getFastValues(sheet);
      for (let i = vals.length - 1; i >= 1; i--) {
        if (String(vals[i][0]).trim() === String(id).trim()) {
          if (!isAdmin) {
            const rowTienda = vals[i][cfg.colTienda];
            const rowEstado = String(vals[i][cfg.colEstado] || '').trim().toLowerCase();
            const isOwner = (sessEmail && matchesIdentity(vals[i][cfg.colUser], sessEmail)) || isStoreAllowedForUser(allowedStores, rowTienda, '');
            const isOpen = (rowEstado === '' || rowEstado === 'abierta' || rowEstado === 'abierto');
            if (!isOwner || !isOpen) {
              const permMsg = 'Sin permisos para eliminar este reporte';
              return { success: false, message: permMsg, error: permMsg };
            }
          }
          sheet.deleteRow(i + 1);
          deletedAny = true;
        }
      }
    }
    return deletedAny ? { success: true } : { success: false, message: 'No encontrado', error: 'No encontrado' };
  } catch (e) {
    const errMsg = e.toString();
    return { success: false, message: errMsg, error: errMsg };
  } finally {
    lock.releaseLock();
  }
}

/**
 * LEE LOS DATOS DE FORMA COMPLETA Y ROBUSTA SIN LIMITACIÓN DE FILAS
 * Lee hasta la última fila y columna con contenido real de la hoja,
 * sin depender exclusivamente de la Columna A ni quedar limitado por rangos fijos.
 */
function getFastValues(sheet) {
  if (!sheet) return [];
  const lastRow = sheet.getLastRow();
  const lastCol = sheet.getLastColumn();
  if (lastRow === 0 || lastCol === 0) return [];
  
  // Leemos todo el rango de datos reales hasta la última fila detectada
  const values = sheet.getRange(1, 1, lastRow, lastCol).getValues();
  
  // Limpieza defensiva de filas completamente vacías al final
  while (values.length > 0) {
    const last = values[values.length - 1];
    const hasData = last.some(cell => cell !== '' && cell !== null && cell !== undefined);
    if (hasData) break;
    values.pop();
  }
  return values;
}

// ==================================================
// NUEVO: MÓDULO PREMIUM DE MENSAJERÍA INTERNA
// ==================================================

function getOrCreateMessagesSheet(ss) {
  let sheet = ss.getSheetByName('Mensajes');
  if (!sheet) {
    sheet = ss.insertSheet('Mensajes');
    sheet.appendRow(['ID', 'Fecha', 'Remitente', 'Destinatario', 'Mensaje', 'Leido', 'Motivo']);
    sheet.getRange(1, 1, 1, 7).setFontWeight('bold').setBackground('#ffe6cc');
  }
  return sheet;
}

function getMessagingUsers(ss) {
  const sheet = getSheetDefensive(ss, 'Usuarios');
  if (!sheet) return { success: false, message: 'Hoja Usuarios no encontrada', error: 'Hoja Usuarios no encontrada' };

  const data = getFastValues(sheet);
  data.shift(); // Remover cabecera

  const users = data.map(r => ({
    email: String(r[0] || '').trim(),
    rol: String(r[2] || '').trim().toUpperCase()
  })).filter(u => u.email);

  return { success: true, users: users };
}

function sendInstantMessage(ss, data, session) {
  if (!session || !session.email) {
    return { success: false, message: 'Sesión no válida o caducada', error: 'Sesión no válida o caducada', code: 'SESSION_EXPIRED' };
  }
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(15000);
    const sheet = getOrCreateMessagesSheet(ss);

    const id = 'MSG_' + Date.now() + '_' + Math.floor(Math.random() * 1000);
    const fecha = new Date().toISOString();
    const rawSender = String(data.remitente || '').trim();
    const isAdmin = isAdminSession(session);
    // Solo un administrador puede enviar mensajes bajo identidad 'Sistema'; el resto siempre usa su sesión
    const remitente = (isAdmin && normalizeAuthStr(rawSender) === 'sistema')
      ? 'Sistema'
      : session.email;
    const destinatario = String(data.destinatario || '').trim();
    const mensaje = String(data.mensaje || '').trim();
    const motivo = String(data.motivo || '').trim();
    const leido = 'Pendiente';

    if (!remitente || !destinatario || !mensaje) {
      return { success: false, message: 'Campos incompletos', error: 'Campos incompletos' };
    }

    sheet.appendRow([id, fecha, remitente, destinatario, mensaje, leido, motivo]);
    SpreadsheetApp.flush(); // Forzar guardado en disco inmediato antes de liberar bloqueo
    return { success: true };
  } catch (e) {
    const errMsg = e.toString();
    return { success: false, message: errMsg, error: errMsg };
  } finally {
    try { lock.releaseLock(); } catch (e) {}
  }
}

function markAllMessagesRead(ss, email, msgIdsStr, session) {
  if (!session || !session.email) {
    return { success: false, message: 'Sesión no válida o caducada', error: 'Sesión no válida o caducada', code: 'SESSION_EXPIRED' };
  }
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(15000);
    const sheet = getOrCreateMessagesSheet(ss);

    const data = getFastValues(sheet);
    let modified = false;

    const isAdmin = isAdminSession(session);
    const effectiveEmail = (!isAdmin && session.email) ? session.email : email;
    const targetEmailNorm = normalizeAuthStr(effectiveEmail);
    let targetIds = [];
    if (msgIdsStr) {
      try {
        targetIds = JSON.parse(msgIdsStr);
      } catch (e) {}
    }

    for (let i = 1; i < data.length; i++) {
      const msgId = String(data[i][0] || '').trim();
      const estadoNorm = normalizeAuthStr(data[i][5]);

      const belongsToCaller = targetEmailNorm && matchesIdentity(data[i][3], targetEmailNorm);
      if (!isAdmin && !belongsToCaller) continue;

      let shouldMark = false;
      if (targetIds.length > 0) {
        shouldMark = targetIds.includes(msgId);
      } else {
        shouldMark = belongsToCaller && estadoNorm !== 'leido';
      }

      if (shouldMark && estadoNorm !== 'leido') {
        sheet.getRange(i + 1, 6).setValue('Leido');
        modified = true;
      }
    }

    return { success: true, modified: modified };
  } catch (e) {
    const errMsg = e.toString();
    return { success: false, message: errMsg, error: errMsg };
  } finally {
    try { lock.releaseLock(); } catch (e) {}
  }
}

function getUserMessages(ss, email, session) {
  if (!session || !session.email) {
    return { success: false, message: 'Sesión no válida o caducada', error: 'Sesión no válida o caducada', code: 'SESSION_EXPIRED' };
  }
  const sheet = getOrCreateMessagesSheet(ss);
  const data = getFastValues(sheet);
  const isAdmin = isAdminSession(session);
  const cleanEmail = (!isAdmin && session.email)
    ? normalizeAuthStr(session.email)
    : normalizeAuthStr(email || '');

  const debugStats = {
    filasTotales: data.length,
    emailBuscado: cleanEmail,
    columnas: sheet.getLastColumn()
  };

  if (data.length <= 1) {
    return { success: true, messages: [], debug: debugStats };
  }

  data.shift(); // Quitar cabecera

  const userMsgs = data.filter(r => {
    return cleanEmail && (matchesIdentity(r[2], cleanEmail) || matchesIdentity(r[3], cleanEmail));
  }).map(r => ({
    id: r[0],
    fecha: r[1],
    remitente: r[2],
    destinatario: r[3],
    mensaje: r[4],
    leido: r[5],
    motivo: r[6] || ''
  }));

  // Ordenar cronológico descendente
  userMsgs.sort((a, b) => new Date(b.fecha) - new Date(a.fecha));

  debugStats.filtrados = userMsgs.length;

  return {
    success: true,
    messages: userMsgs,
    debug: debugStats
  };
}

function markInstantMessageRead(ss, messageId, session) {
  if (!session || !session.email) {
    return { success: false, message: 'Sesión no válida o caducada', error: 'Sesión no válida o caducada', code: 'SESSION_EXPIRED' };
  }
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(15000);
    const sheet = getOrCreateMessagesSheet(ss);
    const data = getFastValues(sheet);
    const isAdmin = isAdminSession(session);
    const sessEmail = normalizeAuthStr(session.email);

    for (let i = 1; i < data.length; i++) {
      if (data[i][0] === messageId) {
        if (!isAdmin) {
          if (!matchesIdentity(data[i][3], sessEmail)) {
            const permMsg = 'Sin permisos para marcar este mensaje';
            return { success: false, message: permMsg, error: permMsg };
          }
        }
        sheet.getRange(i + 1, 6).setValue('Leido');
        return { success: true };
      }
    }
    const notFound = 'Mensaje no encontrado';
    return { success: false, message: notFound, error: notFound };
  } catch (e) {
    const errMsg = e.toString();
    return { success: false, message: errMsg, error: errMsg };
  } finally {
    try { lock.releaseLock(); } catch (e) {}
  }
}

// ==================================================
// REPLICACIÓN Y GESTIÓN DE LDUS DUMMY STOCK Y DEVOLUCIONES EN GOOGLE SHEETS
// Pestañas maestras: 'LDUS DUMMY STOCK' y 'DEVOLUCIONES'
// ==================================================

function getLdusStockSheet(ss) {
  let sheet = getSheetDefensive(ss, 'LDUS DUMMY STOCK');
  if (!sheet) sheet = getSheetDefensive(ss, 'LDUS DUMMY STORE');
  return sheet;
}

function ensureLdusStockSheet(ss) {
  let sheet = getLdusStockSheet(ss);
  if (!sheet) {
    sheet = ss.insertSheet('LDUS DUMMY STOCK');
    sheet.appendRow([
      'Retailer', 'StoreCode', 'Tienda', 'Nº mesas', 'Mesa', 'Producto (listado)',
      'IMEI', 'Estado', 'Otros IMEI (unidades adicionales)', 'Observación',
      'Tipo Acción', 'Usuario Modificación', 'Fecha Modificación'
    ]);
  } else {
    ensureLdusAuditHeaders(sheet);
  }
  return sheet;
}

function ensureLdusAuditHeaders(sheet) {
  if (!sheet) return;
  const headerRange = sheet.getRange(1, 11, 1, 3);
  const vals = headerRange.getValues()[0];
  if (!vals[0] && !vals[1] && !vals[2]) {
    headerRange.setValues([['Tipo Acción', 'Usuario Modificación', 'Fecha Modificación']]);
  }
}

function getLastRealStockRow(fastValues) {
  if (!Array.isArray(fastValues) || fastValues.length === 0) return 1;
  for (let i = fastValues.length - 1; i >= 1; i--) {
    const row = fastValues[i];
    if (!row) continue;
    for (let c = 0; c < 10; c++) {
      if (row[c] !== '' && row[c] !== null && row[c] !== undefined) {
        return i + 1;
      }
    }
  }
  return 1;
}

function normalizePlainImei(val) {
  if (val === null || val === undefined || val === '') return '';
  if (typeof val === 'number' && isFinite(val)) {
    return Math.round(val).toFixed(0);
  }
  const s = String(val).trim();
  if (/^\d+\.0+$/.test(s)) return s.replace(/\.0+$/, '');
  return s;
}

function setPlainTextCell(sheet, row, col, val) {
  const txt = (val === null || val === undefined) ? '' : String(val);
  sheet.getRange(row, col).setNumberFormat('@').setValue(txt);
}

function _ensureAuditSheet(ss) {
  let auditSheet = getSheetDefensive(ss, 'Registro_Feishu_IMEIs');
  if (!auditSheet) {
    auditSheet = ss.insertSheet('Registro_Feishu_IMEIs');
    auditSheet.appendRow([
      'Fecha/Hora', 'Retailer', 'StoreCode', 'Tienda', 'Mesa', 'Posición',
      'Modelo', 'Código', 'IMEI', 'Tipología', 'Acción', 'Motivo',
      'Modelo Anterior', 'IMEI Anterior', 'Observaciones', 'Usuario', 'Fila Hoja'
    ]);
  }
  return auditSheet;
}

function appendAuditImeiRow(ss, rowArray) {
  const auditSheet = _ensureAuditSheet(ss);
  const nextRow = Math.max(2, auditSheet.getLastRow() + 1);
  const normalized = rowArray.slice(0, 17);
  while (normalized.length < 17) normalized.push('');
  normalized[8] = normalizePlainImei(normalized[8]);
  normalized[13] = normalizePlainImei(normalized[13]);
  auditSheet.getRange(nextRow, 9).setNumberFormat('@');
  auditSheet.getRange(nextRow, 14).setNumberFormat('@');
  auditSheet.getRange(nextRow, 1, 1, 17).setValues([normalized]);
  return nextRow;
}

function appendAuditImeiRows(ss, rowsArray) {
  if (!Array.isArray(rowsArray) || rowsArray.length === 0) return;
  const auditSheet = _ensureAuditSheet(ss);
  const startRow = Math.max(2, auditSheet.getLastRow() + 1);
  const normalizedRows = rowsArray.map(r => {
    const out = r.slice(0, 17);
    while (out.length < 17) out.push('');
    out[8] = normalizePlainImei(out[8]);
    out[13] = normalizePlainImei(out[13]);
    return out;
  });
  auditSheet.getRange(startRow, 9, normalizedRows.length, 1).setNumberFormat('@');
  auditSheet.getRange(startRow, 14, normalizedRows.length, 1).setNumberFormat('@');
  auditSheet.getRange(startRow, 1, normalizedRows.length, 17).setValues(normalizedRows);
}

function getDevolucionesSheet(ss) {
  return getSheetDefensive(ss, 'DEVOLUCIONES');
}

function ensureDevolucionesSheet(ss) {
  let sheet = getDevolucionesSheet(ss);
  if (!sheet) {
    sheet = ss.insertSheet('DEVOLUCIONES');
    sheet.appendRow([
      'Retailer', 'StoreCode', 'Tienda', 'Dispositivo', 'FechaCheck',
      'IMEI', 'Estado', 'Mueble', 'Devoluciones FF', 'Tio de producto'
    ]);
  }
  return sheet;
}

function formatFechaCheck(d) {
  if (!d) d = new Date();
  if (typeof d === 'string') {
    if (d.includes('/')) return d;
    const parts = d.split('-');
    if (parts.length === 3) return parts[2].slice(0, 2) + '/' + parts[1] + '/' + parts[0];
    return d;
  }
  const dateObj = new Date(d);
  if (isNaN(dateObj.getTime())) return new Date().toLocaleDateString('es-ES');
  const dd = String(dateObj.getDate()).padStart(2, '0');
  const mm = String(dateObj.getMonth() + 1).padStart(2, '0');
  const yyyy = dateObj.getFullYear();
  return dd + '/' + mm + '/' + yyyy;
}

function _getFurnitureKind(mesa) {
  const s = normalizeAuthStr(mesa || 'mesa 1');
  if (s.indexOf('columna') === 0) return 'columna';
  if (s.indexOf('wall') === 0) return 'wall';
  if (s.indexOf('lineal') === 0 || s.indexOf('wearable') !== -1) return 'wearables';
  if (s.indexOf('escalerilla') !== -1) return 'escalerilla';
  if (s.indexOf('cabecera') !== -1) return 'cabecera';
  if (s.indexOf('mesa') === 0 || /^\d+$/.test(s)) return 'mesa';
  return 'other';
}

function _findVerifiedStockRow(fastValues, expectedRow, targetStore, targetMesa, targetMod, targetImei, altMod) {
  const sTarget = normalizeAuthStr(targetStore);
  const mTarget = normalizeAuthStr(targetMesa);
  const targetKind = mTarget ? _getFurnitureKind(mTarget) : '';
  const modTarget = normalizeAuthStr(targetMod);
  const altModTarget = normalizeAuthStr(altMod);
  const imeiTarget = normalizePlainImei(targetImei).toLowerCase();

  const rowMatches = (r, checkMesa, allowAltMod) => {
    if (!r) return false;
    const rRms = normalizeAuthStr(r[1]);
    const rTienda = normalizeAuthStr(r[2]);
    const rMesa = normalizeAuthStr(r[4]);
    const rMod = normalizeAuthStr(r[5]);
    const rImei = normalizePlainImei(r[6]).toLowerCase();

    const storeOk = !sTarget || rRms === sTarget || rTienda === sTarget;
    const kindOk = !targetKind || _getFurnitureKind(r[4]) === targetKind;
    const mesaOk = !checkMesa || !mTarget || rMesa === mTarget;
    const modMatches = Boolean(modTarget && rMod === modTarget) || Boolean(allowAltMod && altModTarget && rMod === altModTarget);
    const modOrImeiOk = modMatches || (imeiTarget && rImei === imeiTarget) || (!modTarget && !altModTarget && !imeiTarget);
    return storeOk && kindOk && mesaOk && modOrImeiOk;
  };

  if (expectedRow >= 2 && expectedRow <= fastValues.length) {
    if (rowMatches(fastValues[expectedRow - 1], false, true)) {
      return expectedRow;
    }
  }

  // Fallback por contenido completo si las filas se desplazaron o excelRow está obsoleto
  for (let i = 1; i < fastValues.length; i++) {
    if (rowMatches(fastValues[i], true, false)) {
      return i + 1;
    }
  }
  if (mTarget) {
    for (let i = 1; i < fastValues.length; i++) {
      if (rowMatches(fastValues[i], false, false)) {
        return i + 1;
      }
    }
  }
  return 0;
}

// Inserción interna en 'DEVOLUCIONES' SIN adquirir/liberar ScriptLock (para ser invocada bajo un lock externo o propio).
function _recordDevolucionInternal(ss, data, options) {
  const opts = options || {};
  const deleteFromStock = Boolean(opts.deleteFromStock);
  const sheet = ensureDevolucionesSheet(ss);
  const fechaCheckStr = formatFechaCheck(data.fechaCheck || data.fecha);

  const row = [
    data.retailer || data.cuenta || '',
    data.storeCode || data.rms || '',
    data.tienda || '',
    data.dispositivo || data.dispositivoRetirado || data.modeloAnterior || data.modelo || '',
    fechaCheckStr,
    data.imei !== undefined ? String(data.imei) : (data.imeiRetirado !== undefined ? String(data.imeiRetirado) : (data.imeiAnterior ? String(data.imeiAnterior) : '')),
    data.estado || data.motivo || 'Cambio de terminal',
    data.mueble || data.mesa || 'Mesa 1',
    data.devolucionesFF || data.usuario || 'Field Force',
    data.tipoProducto || data.tioDeProducto || (data.isDummy ? 'Dummy' : 'LDU')
  ];

  sheet.appendRow(row);

  let deletedFromStock = false;
  if (deleteFromStock) {
    try {
      const sheetStock = getLdusStockSheet(ss);
      if (sheetStock && sheetStock.getLastRow() >= 2) {
        const fastValues = getFastValues(sheetStock);
        const expectedRow = Number(data.excelRow || data.row || 0);
        const targetStore = data.storeCode || data.rms || data.tienda || '';
        const targetMesa = data.mueble || data.mesa || '';
        const targetMod = data.dispositivo || data.dispositivoRetirado || data.modelo || '';
        const targetImei = data.imei || data.imeiRetirado || '';
        const targetRow = _findVerifiedStockRow(fastValues, expectedRow, targetStore, targetMesa, targetMod, targetImei);
        if (targetRow && targetRow >= 2 && targetRow <= sheetStock.getLastRow()) {
          sheetStock.deleteRow(targetRow);
          deletedFromStock = true;
        }
      }
    } catch (delErr) {
      console.warn('No se pudo borrar fila de stock:', delErr);
    }
  }

  return {
    success: true,
    message: 'Devolución registrada en DEVOLUCIONES' + (deletedFromStock ? ' y eliminada de LDUS DUMMY STOCK.' : '.'),
    deletedFromStock: deletedFromStock,
    row: row
  };
}

function handleRecordDevolucion(ss, data, session) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(15000);
    if (session && !isAdminSession(session)) {
      const allowedStores = getUserAllowedStoresMap(ss, session);
      if (!isStoreAllowedForUser(allowedStores, data.tienda, data.storeCode || data.rms)) {
        return { success: false, message: 'No tienes permisos para registrar devoluciones en esta tienda' };
      }
      data = Object.assign({}, data, { devolucionesFF: session.email, usuario: session.email });
    }
    return _recordDevolucionInternal(ss, data, { deleteFromStock: true });
  } catch (err) {
    return { success: false, message: 'Error registrando devolución: ' + err.toString() };
  } finally {
    try { lock.releaseLock(); } catch(e) {}
  }
}

function handleGetDevoluciones(ss, session) {
  try {
    if (!session || !session.email) {
      return { success: false, message: 'Sesión no válida o caducada', error: 'Sesión no válida o caducada', code: 'SESSION_EXPIRED' };
    }
    const sheet = getDevolucionesSheet(ss);
    if (!sheet || sheet.getLastRow() < 2) {
      return { success: true, count: 0, records: [] };
    }
    const isAdmin = isAdminSession(session);
    const allowedStores = !isAdmin ? getUserAllowedStoresMap(ss, session) : null;
    const data = getFastValues(sheet);
    const records = [];
    for (let i = 1; i < data.length; i++) {
      const r = data[i];
      if (!isAdmin && !isStoreAllowedForUser(allowedStores, r[2], r[1])) {
        continue;
      }
      records.push({
        row: i + 1,
        retailer: r[0] || '',
        storeCode: r[1] || '',
        tienda: r[2] || '',
        dispositivo: r[3] || '',
        fechaCheck: r[4] || '',
        imei: r[5] || '',
        estado: r[6] || '',
        mueble: r[7] || '',
        devolucionesFF: r[8] || '',
        tipoProducto: r[9] || ''
      });
    }
    return { success: true, count: records.length, records: records.reverse() };
  } catch (err) {
    const errMsg = 'Error obteniendo devoluciones: ' + err.toString();
    return { success: false, message: errMsg, error: errMsg };
  }
}

function handleReportTerminalChange(ss, data, session) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(25000);
    if (session && !isAdminSession(session)) {
      const allowedStores = getUserAllowedStoresMap(ss, session);
      if (!isStoreAllowedForUser(allowedStores, data.tienda, data.storeCode || data.rms)) {
        return { success: false, message: 'No tienes permisos para modificar esta tienda' };
      }
    }
    const fechaCheckStr = formatFechaCheck(data.fechaCheck || data.fecha);
    const retiredTip = data.tipoProducto || 'LDU';
    const newTip = data.isDummy ? 'Dummy' : (data.nuevaTipologia || 'LDU');

    // 1. REGISTRAR DEVOLUCIÓN EN LA PESTAÑA 'DEVOLUCIONES'
    const sheetDev = ensureDevolucionesSheet(ss);
    const devRow = [
      data.retailer || data.cuenta || '',
      data.storeCode || data.rms || '',
      data.tienda || '',
      data.dispositivoRetirado || data.modeloAnterior || data.modelo || '',
      fechaCheckStr,
      data.imeiRetirado !== undefined ? normalizePlainImei(data.imeiRetirado) : (data.imeiAnterior !== undefined ? normalizePlainImei(data.imeiAnterior) : ''),
      data.motivo || data.estado || 'Cambio de terminal',
      data.mueble || data.mesa || 'Mesa 1',
      data.devolucionesFF || data.usuario || 'Field Force',
      retiredTip
    ];
    sheetDev.getRange(sheetDev.getLastRow() + 1, 6).setNumberFormat('@');
    sheetDev.appendRow(devRow);

    // 2. ACTUALIZAR PUESTO EN LA PESTAÑA 'LDUS DUMMY STOCK'
    const sheetStock = ensureLdusStockSheet(ss);
    let targetRow = Number(data.excelRow || data.row || 0);
    const fastValues = getFastValues(sheetStock);
    const targetStore = String(data.storeCode || data.rms || data.tienda || '').trim().toLowerCase();
    const targetMesa = String(data.mueble || data.mesa || '').trim().toLowerCase();
    const targetModRet = String(data.dispositivoRetirado || data.modeloAnterior || data.modelo || '').trim().toLowerCase();
    const targetImei = normalizePlainImei(data.imeiRetirado !== undefined ? data.imeiRetirado : (data.imeiAnterior || ''));

    // Comprobar si targetRow apunta exactamente a la tienda y modelo/imei esperado
    let isRowDirectMatch = false;
    if (targetRow >= 2 && targetRow <= fastValues.length) {
      const r = fastValues[targetRow - 1];
      const rRms = String(r[1] || '').trim().toLowerCase();
      const rTienda = String(r[2] || '').trim().toLowerCase();
      const rMod = String(r[5] || '').trim().toLowerCase();
      const rImei = normalizePlainImei(r[6]);

      if ((!targetStore || rRms === targetStore || rTienda === targetStore) &&
          (!targetModRet || rMod === targetModRet || (targetImei && rImei === targetImei))) {
        isRowDirectMatch = true;
      }
    }

    // Si no coincide directamente (por eliminaciones previas que desplazaron las filas), buscar por contenido
    if (!isRowDirectMatch) {
      targetRow = 0;
      for (let i = 1; i < fastValues.length; i++) {
        const rRms = String(fastValues[i][1] || '').trim().toLowerCase();
        const rTienda = String(fastValues[i][2] || '').trim().toLowerCase();
        const rMesa = String(fastValues[i][4] || '').trim().toLowerCase();
        const rMod = String(fastValues[i][5] || '').trim().toLowerCase();
        const rImei = normalizePlainImei(fastValues[i][6]);

        const matchesStore = !targetStore || rRms === targetStore || rTienda === targetStore;
        const matchesMesa = !targetMesa || rMesa === targetMesa;
        const matchesModelOrImei = (!targetModRet || rMod === targetModRet) || (targetImei && rImei === targetImei);

        if (matchesStore && matchesMesa && matchesModelOrImei) {
          targetRow = i + 1;
          break;
        }
      }
    }

    let stockUpdated = false;
    let stockInserted = false;
    const isDevolucionPura = data.isDevolucion === true || 
                             String(data.tipoAccion || data.motivo || '').toLowerCase().includes('devoluc') || 
                             !data.nuevoModelo;

    const newImeiClean = data.isDummy ? '' : (data.nuevoImei !== undefined ? normalizePlainImei(data.nuevoImei) : '');
    const newEstado = data.isDummy ? 'Maqueta dummy' : (newImeiClean ? 'Disponible en tienda' : 'Sin asignar');
    const obsTexto = (data.observaciones ? data.observaciones + ' · ' : '') + 
      `Sustitución ${fechaCheckStr}. Retirado a DEVOLUCIONES: ${data.dispositivoRetirado || ''} [${data.imeiRetirado || 'Sin IMEI'}]`;
    const actionLabel = data.motivo || 'Cambio de modelo';
    const actorUser = (session && session.email) || data.usuario || '';

    if (targetRow && targetRow >= 2 && targetRow <= sheetStock.getLastRow()) {
      if (isDevolucionPura) {
        // En devolución: la fila en LDUS DUMMY STOCK debe desaparecer completamente
        sheetStock.deleteRow(targetRow);
        stockUpdated = true;
      } else {
        // Reemplazo completo de toda la fila con el terminal entrante
        if (data.nuevaMesa || data.mueble || data.mesa) {
          sheetStock.getRange(targetRow, 5).setValue(String(data.nuevaMesa || data.mueble || data.mesa));
        }
        if (data.nuevoModelo) {
          sheetStock.getRange(targetRow, 6).setValue(String(data.nuevoModelo));
        }
        setPlainTextCell(sheetStock, targetRow, 7, newImeiClean);
        sheetStock.getRange(targetRow, 8).setValue(newEstado);
        sheetStock.getRange(targetRow, 9).setValue(''); // Limpiar "Otros IMEI" del terminal anterior
        sheetStock.getRange(targetRow, 10).setValue(obsTexto);
        sheetStock.getRange(targetRow, 11, 1, 3).setValues([[actionLabel, actorUser, new Date()]]);
        stockUpdated = true;
      }
    } else if (!isDevolucionPura && data.nuevoModelo) {
      // Si no existía fila previa en LDUS DUMMY STOCK, insertar automáticamente en la última fila real
      const storeMeta = _resolveStoreMetaFromMaster(ss, data.tienda, data.storeCode || data.rms);
      targetRow = getLastRealStockRow(fastValues) + 1;
      sheetStock.getRange(targetRow, 7).setNumberFormat('@');
      sheetStock.getRange(targetRow, 1, 1, 13).setValues([[
        data.retailer || data.cuenta || storeMeta.cuenta || '',
        data.storeCode || data.rms || storeMeta.rms || '',
        data.tienda || storeMeta.nombre || '',
        data.numMesas || storeMeta.numMesas || 1,
        data.nuevaMesa || data.mueble || data.mesa || 'Mesa 1',
        String(data.nuevoModelo),
        newImeiClean,
        newEstado,
        '',
        obsTexto,
        actionLabel,
        actorUser,
        new Date()
      ]]);
      stockUpdated = true;
      stockInserted = true;
    }

    // 3. AUDITORÍA EN 'Registro_Feishu_IMEIs'
    appendAuditImeiRow(ss, [
      new Date().toISOString(),
      data.retailer || data.cuenta || '',
      data.storeCode || data.rms || '',
      data.tienda || '',
      data.mueble || data.mesa || '',
      data.posicion || 1,
      data.nuevoModelo || '',
      data.codigo || '',
      newImeiClean,
      newTip,
      actionLabel,
      data.motivo || 'Cambio de terminal',
      data.dispositivoRetirado || data.modeloAnterior || '',
      data.imeiRetirado || data.imeiAnterior || '',
      data.observaciones || '',
      actorUser,
      targetRow || ''
    ]);

    return {
      success: true,
      message: stockInserted
        ? `Cambio guardado: terminal retirado en DEVOLUCIONES y nuevo terminal añadido a LDUS DUMMY STOCK (Fila ${targetRow}).`
        : 'Cambio de terminal guardado: fila actualizada en LDUS DUMMY STOCK y añadido a DEVOLUCIONES.',
      stockUpdated: stockUpdated,
      inserted: stockInserted,
      targetRow: targetRow,
      devolucionRow: devRow
    };
  } catch (err) {
    return { success: false, message: 'Error en reportTerminalChange: ' + err.toString() };
  } finally {
    try { lock.releaseLock(); } catch(e) {}
  }
}

function _buildStoreMasterIndex(ss) {
  const index = { byName: {}, byRms: {} };
  const storesSheet = getSheetDefensive(ss, 'Tiendas');
  if (!storesSheet) return index;
  const rows = getFastValues(storesSheet);
  if (rows.length <= 1) return index;
  for (let i = 1; i < rows.length; i++) {
    const meta = {
      rms: rows[i][0] || '',
      cuenta: rows[i][1] || '',
      nombre: rows[i][2] || '',
      numMesas: Number(rows[i][4]) || 1
    };
    const rNorm = normalizeAuthStr(rows[i][0]);
    const nNorm = normalizeAuthStr(rows[i][2]);
    if (nNorm && !index.byName[nNorm]) index.byName[nNorm] = meta;
    if (rNorm && !index.byRms[rNorm]) index.byRms[rNorm] = meta;
  }
  return index;
}

function _resolveStoreMetaFromMaster(ss, tienda, rms, masterIndex) {
  const out = { rms: String(rms || '').trim(), cuenta: '', nombre: String(tienda || '').trim(), numMesas: 1 };
  const tNorm = normalizeAuthStr(tienda);
  const rNorm = normalizeAuthStr(rms);
  if (masterIndex) {
    const found = (tNorm && masterIndex.byName[tNorm]) || (rNorm && masterIndex.byRms[rNorm]) || null;
    if (found) {
      out.rms = found.rms || out.rms;
      out.cuenta = found.cuenta || '';
      out.nombre = found.nombre || out.nombre;
      out.numMesas = Number(found.numMesas) || 1;
    }
    return out;
  }
  const storesSheet = getSheetDefensive(ss, 'Tiendas');
  if (!storesSheet) return out;
  const rows = getFastValues(storesSheet);
  if (rows.length <= 1) return out;
  for (let i = 1; i < rows.length; i++) {
    const rowRms = normalizeAuthStr(rows[i][0]);
    const rowName = normalizeAuthStr(rows[i][2]);
    if ((tNorm && rowName === tNorm) || (rNorm && rowRms === rNorm)) {
      out.rms = rows[i][0] || out.rms;
      out.cuenta = rows[i][1] || '';
      out.nombre = rows[i][2] || out.nombre;
      out.numMesas = Number(rows[i][4]) || 1;
      break;
    }
  }
  return out;
}

function handleAddLdusStockDevice(ss, data, session) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(15000);
    const tienda = String(data.tienda || data.storeName || '').trim();
    const modelo = String(data.modelo || '').trim();
    if (!tienda || !modelo) {
      return { success: false, message: 'Tienda y modelo son obligatorios para añadir un terminal.' };
    }

    if (session && !isAdminSession(session)) {
      const allowedStores = getUserAllowedStoresMap(ss, session);
      if (!isStoreAllowedForUser(allowedStores, tienda, data.rms || data.storeCode)) {
        return { success: false, message: 'No tienes permisos para añadir terminales a esta tienda' };
      }
    }

    const sheet = ensureLdusStockSheet(ss);
    const fastValues = getFastValues(sheet);
    const meta = _resolveStoreMetaFromMaster(ss, tienda, data.rms || data.storeCode);
    const retailer = data.retailer || data.cuenta || meta.cuenta || '';
    const storeCode = data.storeCode || data.rms || meta.rms || '';
    const numMesas = Number(data.numMesas || meta.numMesas || 1);
    const mesa = String(data.mesa || data.mueble || 'Mesa 1').trim();
    const isDummy = Boolean(data.isDummy || String(data.tipologia || '').toLowerCase().includes('dummy'));
    const imei = isDummy ? '' : normalizePlainImei(data.imei || '');
    const estado = isDummy ? 'Maqueta dummy' : (imei ? 'Disponible en tienda' : 'Sin asignar');
    const observacion = String(data.observaciones || data.observacionCambio || '').trim();
    const tipoAccion = String(data.tipoAccion || 'Alta nueva implantación').trim();
    const actor = (session && session.email) || data.usuario || '';

    const resolvedName = meta.nombre || tienda;
    const normTienda = normalizeAuthStr(tienda);
    const normResolved = normalizeAuthStr(resolvedName);
    const normRms = normalizeAuthStr(storeCode);
    const normMesa = normalizeAuthStr(mesa);
    const targetKind = _getFurnitureKind(mesa);

    const storeRows = [];
    const kindRows = [];
    const exactMesaRows = [];
    for (let i = 1; i < fastValues.length; i++) {
      const r = fastValues[i];
      if (!r) continue;
      const rRms = normalizeAuthStr(r[1]);
      const rTienda = normalizeAuthStr(r[2]);
      const matchesStore = (normRms && rRms === normRms) || (normTienda && rTienda === normTienda) || (normResolved && rTienda === normResolved);
      if (!matchesStore) continue;
      const rowNum = i + 1;
      storeRows.push(rowNum);
      if (_getFurnitureKind(r[4]) === targetKind) {
        kindRows.push(rowNum);
        if (normalizeAuthStr(r[4]) === normMesa) {
          exactMesaRows.push(rowNum);
        }
      }
    }

    let newRow = 0;
    let insertedInPlace = false;
    const targetList = exactMesaRows.length > 0 ? exactMesaRows : kindRows;
    const requestedPos = Number(data.posicion || 0);
    if (targetList.length > 0) {
      let insertAfterRow = targetList[targetList.length - 1];
      if (requestedPos >= 1 && requestedPos <= targetList.length) {
        insertAfterRow = targetList[requestedPos - 1] - 1;
      }
      sheet.insertRowAfter(insertAfterRow);
      newRow = insertAfterRow + 1;
      insertedInPlace = true;
    } else if (storeRows.length > 0) {
      const insertAfterRow = storeRows[storeRows.length - 1];
      sheet.insertRowAfter(insertAfterRow);
      newRow = insertAfterRow + 1;
      insertedInPlace = true;
    } else {
      newRow = getLastRealStockRow(fastValues) + 1;
    }

    sheet.getRange(newRow, 7).setNumberFormat('@');
    sheet.getRange(newRow, 1, 1, 13).setValues([[
      retailer,
      storeCode,
      resolvedName,
      numMesas,
      mesa,
      modelo,
      imei,
      estado,
      '',
      observacion,
      tipoAccion,
      actor,
      new Date()
    ]]);

    appendAuditImeiRow(ss, [
      data.timestamp || new Date().toISOString(),
      retailer,
      storeCode,
      resolvedName,
      mesa,
      data.posicion || '',
      modelo,
      data.codigo || '',
      imei,
      isDummy ? 'Dummy' : 'LDU',
      tipoAccion,
      'Alta en mesa',
      '',
      '',
      observacion,
      actor,
      newRow
    ]);

    return {
      success: true,
      inserted: true,
      insertedInPlace: insertedInPlace,
      row: newRow,
      message: `Terminal '${modelo}' añadido a LDUS DUMMY STOCK (Fila ${newRow}).`
    };
  } catch (err) {
    return { success: false, message: 'Error añadiendo terminal a LDUS DUMMY STOCK: ' + err.toString() };
  } finally {
    try { lock.releaseLock(); } catch (e) {}
  }
}

function handleUpdateFeishuImei(ss, data, session) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(15000);
    if (session && !isAdminSession(session)) {
      const allowedStores = getUserAllowedStoresMap(ss, session);
      if (!isStoreAllowedForUser(allowedStores, data.tienda || data.storeName, data.rms || data.storeCode)) {
        return { success: false, message: 'No tienes permisos para modificar terminales de esta tienda' };
      }
    }
    const sheet = ensureLdusStockSheet(ss);
    const fastValues = getFastValues(sheet);

    let targetRow = _findVerifiedStockRow(
      fastValues,
      Number(data.excelRow || data.row || 0),
      data.rms || data.storeCode || data.tienda || '',
      data.mesa || '',
      data.modeloAnterior || data.modelo || '',
      data.imeiAnterior || '',
      data.modelo || ''
    );

    let cloudUpdated = false;
    let inserted = false;
    const isDummyRow = Boolean(data.isDummy || String(data.tipologia || '').toLowerCase().includes('dummy'));
    const imeiVal = isDummyRow ? '' : (data.imei !== undefined ? normalizePlainImei(data.imei) : '');
    const estadoVal = data.estado || (isDummyRow ? 'Maqueta dummy' : (imeiVal ? 'Disponible en tienda' : 'Sin asignar'));
    const actorUser = (session && session.email) || data.usuario || '';

    if (targetRow && targetRow >= 2 && targetRow <= sheet.getLastRow()) {
      // Si se envió un nuevo modelo (o cambio), actualizar Col F (6)
      if (data.modelo) {
        sheet.getRange(targetRow, 6).setValue(String(data.modelo));
      }
      // Col G (7): IMEI como texto plano
      setPlainTextCell(sheet, targetRow, 7, imeiVal);
      // Col H (8): Estado
      sheet.getRange(targetRow, 8).setValue(estadoVal);
      // Col J (10): Observación
      if (data.observacionCambio || data.observaciones) {
        sheet.getRange(targetRow, 10).setValue(String(data.observacionCambio || data.observaciones));
      }
      sheet.getRange(targetRow, 11, 1, 3).setValues([[data.tipoAccion || 'Asignación IMEI', actorUser, new Date()]]);
      cloudUpdated = true;
    } else if (data.modelo && (data.tienda || data.storeName)) {
      // Si la fila no existía aún en LDUS DUMMY STOCK, crearla automáticamente en la última fila real
      const meta = _resolveStoreMetaFromMaster(ss, data.tienda || data.storeName, data.rms || data.storeCode);
      targetRow = getLastRealStockRow(fastValues) + 1;
      sheet.getRange(targetRow, 7).setNumberFormat('@');
      sheet.getRange(targetRow, 1, 1, 13).setValues([[
        data.cuenta || data.retailer || meta.cuenta || '',
        data.rms || data.storeCode || meta.rms || '',
        meta.nombre || data.tienda || data.storeName || '',
        Number(data.numMesas || meta.numMesas || 1),
        data.mesa || 'Mesa 1',
        String(data.modelo),
        imeiVal,
        estadoVal,
        '',
        String(data.observacionCambio || data.observaciones || ''),
        data.tipoAccion || 'Alta nueva implantación',
        actorUser,
        new Date()
      ]]);
      cloudUpdated = true;
      inserted = true;
    }

    if (!cloudUpdated) {
      return {
        success: false,
        cloudUpdated: false,
        message: 'No se pudo localizar ni crear la fila en LDUS DUMMY STOCK; cambio no registrado.'
      };
    }

    // Si es un cambio de modelo o rotura con sustitución, registrar la devolución sin liberar el lock ni borrar la fila actualizada
    if (data.tipoAccion === 'Cambio de modelo' || data.modeloAnterior || data.isDevolucion) {
      try {
        _recordDevolucionInternal(ss, {
          retailer: data.cuenta || data.retailer || '',
          storeCode: data.rms || data.storeCode || '',
          tienda: data.tienda || '',
          dispositivo: data.modeloAnterior || data.dispositivoRetirado || data.modelo || '',
          imei: data.imeiAnterior || data.imeiRetirado || '',
          estado: data.motivoCambio || data.tipoAccion || 'Cambio de modelo',
          mueble: data.mesa || 'Mesa 1',
          devolucionesFF: (session && session.email) || data.usuario || 'Field Force',
          tipoProducto: data.tipologia || (data.isDummy ? 'Dummy' : 'LDU'),
          fechaCheck: data.fecha || ''
        }, { deleteFromStock: false });
      } catch (devErr) {
        console.warn('Error registrando devolución automática:', devErr);
      }
    }

    // 2. Registro histórico de auditoría en 'Registro_Feishu_IMEIs' (solo si LDUS DUMMY STOCK quedó actualizado)
    appendAuditImeiRow(ss, [
      data.timestamp || new Date().toISOString(),
      data.cuenta || data.retailer || '',
      data.rms || data.storeCode || '',
      data.tienda || data.storeName || '',
      data.mesa || '',
      data.posicion || '',
      data.modelo || '',
      data.codigo || '',
      imeiVal,
      isDummyRow ? 'Dummy' : (data.tipologia || 'LDU'),
      data.tipoAccion || '',
      data.motivoCambio || '',
      data.modeloAnterior || '',
      data.imeiAnterior || '',
      data.observacionCambio || data.observaciones || '',
      actorUser,
      targetRow || ''
    ]);

    return {
      success: true,
      cloudUpdated: cloudUpdated,
      inserted: inserted,
      row: targetRow,
      message: inserted
        ? `Nuevo terminal añadido en Google Sheets (LDUS DUMMY STOCK, Fila ${targetRow})`
        : `Guardado directamente en Google Sheets (LDUS DUMMY STOCK, Fila ${targetRow})`
    };
  } catch (err) {
    return { success: false, message: 'Error al guardar en Google Sheets: ' + err.toString() };
  } finally {
    try { lock.releaseLock(); } catch(e) {}
  }
}

function handleBulkUpdateFeishuImeis(ss, data, session) {
  if (!session || !session.email) {
    return { success: false, message: 'Sesión no válida o caducada', error: 'Sesión no válida o caducada', code: 'SESSION_EXPIRED' };
  }
  const items = Array.isArray(data.items) ? data.items : [];
  if (items.length === 0) {
    return { success: true, count: 0, message: 'No hay elementos para actualizar' };
  }

  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(25000);
    const isAdmin = isAdminSession(session);
    const allowedStores = !isAdmin ? getUserAllowedStoresMap(ss, session) : null;
    if (!isAdmin) {
      for (let k = 0; k < items.length; k++) {
        const it = items[k];
        if (!isStoreAllowedForUser(allowedStores, it.tienda || it.storeName, it.rms || it.storeCode)) {
          return { success: false, message: 'No tienes permisos para modificar terminales de la tienda ' + (it.tienda || it.rms || '') };
        }
      }
    }

    const sheet = ensureLdusStockSheet(ss);
    const fastValues = getFastValues(sheet);
    const initialRowCount = fastValues.length;
    const masterIndex = _buildStoreMasterIndex(ss);
    const insertStartRow = getLastRealStockRow(fastValues) + 1;
    let nextInsertRow = insertStartRow;
    let updatedCount = 0;
    const failedItems = [];
    const updatedRows = [];
    const appliedAuditRows = [];
    const dirtyRowNums = {};
    const newRowsToAppend = [];
    const devolucionRowsToAppend = [];
    const nowDate = new Date();

    // Acumular mutaciones en memoria para escribir en bloques contiguos y evitar RPCs celda a celda
    items.forEach((item, idx) => {
      const targetStore = item.rms || item.storeCode || item.tienda || '';
      const targetMod = item.modeloAnterior || item.modelo || '';
      let row = _findVerifiedStockRow(
        fastValues,
        Number(item.excelRow || item.row || 0),
        targetStore,
        item.mesa || '',
        targetMod,
        item.imeiAnterior || '',
        item.modelo || ''
      );

      const isDummyRow = Boolean(item.isDummy || String(item.tipologia || '').toLowerCase().includes('dummy'));
      const imeiVal = isDummyRow ? '' : (item.imei !== undefined ? normalizePlainImei(item.imei) : '');
      const estadoVal = item.estado || (isDummyRow ? 'Maqueta dummy' : (imeiVal ? 'Disponible en tienda' : 'Sin asignar'));
      const actorUser = (session && session.email) || item.usuario || data.usuario || '';
      const obsVal = String(item.observacionCambio || item.observaciones || '');
      const actionVal = item.tipoAccion || 'Asignación IMEI';
      let wasInserted = false;

      if (row >= 2 && row <= fastValues.length) {
        const memRow = fastValues[row - 1] || [];
        while (memRow.length < 13) memRow.push('');
        if (item.modelo) memRow[5] = String(item.modelo);
        memRow[6] = imeiVal;
        memRow[7] = estadoVal;
        if (obsVal) memRow[9] = obsVal;
        memRow[10] = actionVal;
        memRow[11] = actorUser;
        memRow[12] = nowDate;
        fastValues[row - 1] = memRow;
        if (row <= initialRowCount) {
          dirtyRowNums[row] = true;
        } else {
          // Si fue una fila recién preparada en este mismo lote, ya está referenciada en newRowsToAppend
          const appendIdx = row - insertStartRow;
          if (appendIdx >= 0 && appendIdx < newRowsToAppend.length) {
            newRowsToAppend[appendIdx] = memRow.slice(0, 13);
          }
        }
        updatedCount++;
      } else if (item.modelo && (item.tienda || item.storeName)) {
        const meta = _resolveStoreMetaFromMaster(ss, item.tienda || item.storeName, item.rms || item.storeCode, masterIndex);
        row = nextInsertRow++;
        const newRowArr = [
          item.cuenta || item.retailer || meta.cuenta || '',
          item.rms || item.storeCode || meta.rms || '',
          meta.nombre || item.tienda || item.storeName || '',
          Number(item.numMesas || meta.numMesas || 1),
          item.mesa || 'Mesa 1',
          String(item.modelo),
          imeiVal,
          estadoVal,
          '',
          obsVal,
          actionVal,
          actorUser,
          nowDate
        ];
        newRowsToAppend.push(newRowArr);
        while (fastValues.length < row - 1) fastValues.push([]);
        fastValues[row - 1] = newRowArr;
        updatedCount++;
        wasInserted = true;
      } else {
        failedItems.push({ index: idx, tienda: item.tienda || '', modelo: item.modelo || '', error: 'Fila no localizada o no coincide en hoja' });
        return;
      }

      updatedRows.push({ index: idx, row: row, inserted: wasInserted });
      appliedAuditRows.push([
        item.timestamp || item.fecha || new Date().toISOString(),
        item.cuenta || item.retailer || '',
        item.rms || item.storeCode || '',
        item.tienda || item.storeName || '',
        item.mesa || '',
        item.posicion || '',
        item.modelo || '',
        item.codigo || '',
        imeiVal,
        isDummyRow ? 'Dummy' : (item.tipologia || 'LDU'),
        actionVal,
        item.motivoCambio || '',
        item.modeloAnterior || '',
        item.imeiAnterior || '',
        obsVal,
        actorUser,
        row
      ]);

      if (item.tipoAccion === 'Cambio de modelo' || item.modeloAnterior) {
        devolucionRowsToAppend.push([
          item.cuenta || item.retailer || '',
          item.rms || item.storeCode || '',
          item.tienda || '',
          item.modeloAnterior || item.modelo || '',
          formatFechaCheck(item.fecha || ''),
          item.imeiAnterior !== undefined ? normalizePlainImei(item.imeiAnterior) : '',
          item.motivoCambio || item.tipoAccion || 'Cambio de modelo',
          item.mesa || 'Mesa 1',
          actorUser || 'Field Force',
          item.tipologia || (isDummyRow ? 'Dummy' : 'LDU')
        ]);
      }
    });

    // Escritura por bloques contiguos (cols F–M) para filas existentes modificadas
    const sortedDirty = Object.keys(dirtyRowNums).map(Number).sort((a, b) => a - b);
    let bIdx = 0;
    while (bIdx < sortedDirty.length) {
      const startRow = sortedDirty[bIdx];
      let endRow = startRow;
      while (bIdx + 1 < sortedDirty.length && sortedDirty[bIdx + 1] === endRow + 1) {
        bIdx++;
        endRow = sortedDirty[bIdx];
      }
      const len = endRow - startRow + 1;
      const blockValues = [];
      for (let rNum = startRow; rNum <= endRow; rNum++) {
        const memRow = fastValues[rNum - 1] || [];
        blockValues.push([
          memRow[5] !== undefined ? memRow[5] : '',
          memRow[6] !== undefined ? normalizePlainImei(memRow[6]) : '',
          memRow[7] !== undefined ? memRow[7] : '',
          memRow[8] !== undefined ? memRow[8] : '',
          memRow[9] !== undefined ? memRow[9] : '',
          memRow[10] !== undefined ? memRow[10] : '',
          memRow[11] !== undefined ? memRow[11] : '',
          memRow[12] !== undefined ? memRow[12] : nowDate
        ]);
      }
      sheet.getRange(startRow, 7, len, 1).setNumberFormat('@');
      sheet.getRange(startRow, 6, len, 8).setValues(blockValues);
      bIdx++;
    }

    // Inserción única para todas las altas nuevas del lote
    if (newRowsToAppend.length > 0) {
      sheet.getRange(insertStartRow, 7, newRowsToAppend.length, 1).setNumberFormat('@');
      sheet.getRange(insertStartRow, 1, newRowsToAppend.length, 13).setValues(newRowsToAppend);
    }

    // Inserción única en 'DEVOLUCIONES' para todo el lote
    if (devolucionRowsToAppend.length > 0) {
      try {
        const devSheet = ensureDevolucionesSheet(ss);
        const devStartRow = Math.max(2, devSheet.getLastRow() + 1);
        devSheet.getRange(devStartRow, 6, devolucionRowsToAppend.length, 1).setNumberFormat('@');
        devSheet.getRange(devStartRow, 1, devolucionRowsToAppend.length, 10).setValues(devolucionRowsToAppend);
      } catch (devBatchErr) {
        console.warn('Error registrando devoluciones en lote:', devBatchErr);
      }
    }

    // Guardado en auditoría únicamente de filas realmente aplicadas en LDUS DUMMY STOCK
    if (appliedAuditRows.length > 0) {
      appendAuditImeiRows(ss, appliedAuditRows);
    }

    return {
      success: updatedCount > 0 || failedItems.length === 0,
      count: items.length,
      updatedInSheet: updatedCount,
      updatedRows: updatedRows,
      failedItems: failedItems,
      cloudUpdated: updatedCount > 0,
      message: `Se han actualizado ${updatedCount} de ${items.length} terminales en Google Sheets (LDUS DUMMY STOCK).`
    };
  } catch (err) {
    const errMsg = 'Error al sincronizar lote en Google Sheets: ' + err.toString();
    return { success: false, message: errMsg, error: errMsg };
  } finally {
    try { lock.releaseLock(); } catch (e) {}
  }
}

function handleGetFeishuImeis(ss, session) {
  try {
    if (!session || !session.email) {
      return { success: false, message: 'Sesión no válida o caducada', error: 'Sesión no válida o caducada', code: 'SESSION_EXPIRED' };
    }
    const liveStoresRes = getLiveStoresForSession(ss, session);
    const liveByName = liveStoresRes.allByName || liveStoresRes.allByKey || {};
    const liveByRms = liveStoresRes.uniqueByRms || {};
    const isAdmin = Boolean(liveStoresRes.isAdmin);
    let allowedMap = null;
    if (!isAdmin) {
      allowedMap = { names: {}, rms: {} };
      (liveStoresRes.stores || []).forEach(st => {
        const n = normalizeAuthStr(st.nombre);
        const r = normalizeAuthStr(st.rms);
        if (n) allowedMap.names[n] = true;
        if (r) allowedMap.rms[r] = true;
      });
    }

    const sheet = getLdusStockSheet(ss);
    if (sheet && sheet.getLastRow() >= 2) {
      const data = getFastValues(sheet);
      const sheetRmsFirstStore = {};
      const sheetAmbiguousRms = {};
      const sheetStoreNamesSet = {};
      for (let j = 1; j < data.length; j++) {
        const sN = normalizeAuthStr(String(data[j][2] || '').trim());
        const sR = String(data[j][1] || '').trim().toUpperCase();
        if (sN) sheetStoreNamesSet[sN] = true;
        if (isValidUniqueRms(sR) && sN) {
          if (sheetRmsFirstStore[sR] && sheetRmsFirstStore[sR] !== sN) {
            sheetAmbiguousRms[sR] = true;
          } else {
            sheetRmsFirstStore[sR] = sN;
          }
        }
      }

      const records = [];
      const storeMesas = {};
      for (let i = 1; i < data.length; i++) {
        const row = data[i];
        const storeName = String(row[2] || '').trim();
        const rawRms = String(row[1] || '').trim().toUpperCase();
        const normName = normalizeAuthStr(storeName);
        const byNameStore = normName ? (liveByName[normName] || null) : null;
        let liveStore = byNameStore;
        if (!liveStore && isValidUniqueRms(rawRms) && !sheetAmbiguousRms[rawRms] && liveByRms[rawRms]) {
          const candidateByRms = liveByRms[rawRms];
          const candNorm = normalizeAuthStr(candidateByRms.nombre);
          // Evitar fusionar dos tiendas distintas si candidateByRms ya tiene filas propias con otro nombre
          if (!storeName || candNorm === normName || !sheetStoreNamesSet[candNorm]) {
            liveStore = candidateByRms;
          }
        }

        const resolvedStoreName = (liveStore && liveStore.nombre) ? liveStore.nombre : storeName;
        const resolvedRms = (liveStore && liveStore.rms) || row[1] || '';
        if (!isAdmin && !isStoreAllowedForUser(allowedMap, resolvedStoreName, resolvedRms)) {
          continue;
        }

        let numMesas = Number(row[3]) || 0;
        if (numMesas <= 0 && liveStore && Number(liveStore.Mesa) > 0) {
          numMesas = Number(liveStore.Mesa);
        }
        if (resolvedStoreName && numMesas > 0) {
          storeMesas[resolvedStoreName] = numMesas;
        }
        const modelo = String(row[5] || '').trim();
        const imei = normalizePlainImei(row[6]);
        const estado = String(row[7] || '').trim();
        const observacion = String(row[9] || '').trim();
        const tipoAccion = String(row[10] || '').trim();
        const isDummy = estado.toLowerCase().includes('dummy') || modelo.toLowerCase().includes('dummy');

        if (modelo || imei || tipoAccion || observacion || isDummy) {
          records.push({
            excelRow: i + 1,
            cuenta: (liveStore && liveStore.cuenta) || row[0] || '',
            rms: resolvedRms,
            tienda: resolvedStoreName,
            numMesas: numMesas,
            mesa: row[4] || '',
            modelo: modelo,
            imei: imei,
            estado: estado,
            isDummy: isDummy,
            observacionCambio: observacion,
            tipoAccion: tipoAccion,
            usuario: (liveStore && liveStore.usuario) || row[11] || '',
            fechaModificacion: row[12] || ''
          });
        }
      }
      return {
        success: true,
        source: 'google_sheets_ldus',
        count: records.length,
        totalRowsInSheet: records.length,
        storeMesas: storeMesas,
        records: records,
        tiendas: liveStoresRes.stores,
        hasLiveTiendas: liveStoresRes.hasSheet
      };
    }

    // Fallback a Registro_Feishu_IMEIs si la pestaña principal aún no tiene datos
    const auditSheet = getSheetDefensive(ss, 'Registro_Feishu_IMEIs');
    if (!auditSheet) {
      return { success: true, source: 'none', records: [], tiendas: liveStoresRes.stores, hasLiveTiendas: liveStoresRes.hasSheet };
    }
    const data = getFastValues(auditSheet);
    if (data.length <= 1) return { success: true, source: 'none', records: [], tiendas: liveStoresRes.stores, hasLiveTiendas: liveStoresRes.hasSheet };
    const auditRmsFirstStore = {};
    const auditAmbiguousRms = {};
    const auditStoreNamesSet = {};
    for (let j = 1; j < data.length; j++) {
      const sN = normalizeAuthStr(String(data[j][3] || '').trim());
      const sR = String(data[j][2] || '').trim().toUpperCase();
      if (sN) auditStoreNamesSet[sN] = true;
      if (isValidUniqueRms(sR) && sN) {
        if (auditRmsFirstStore[sR] && auditRmsFirstStore[sR] !== sN) {
          auditAmbiguousRms[sR] = true;
        } else {
          auditRmsFirstStore[sR] = sN;
        }
      }
    }
    const records = [];
    for (let i = 1; i < data.length; i++) {
      const rowStore = String(data[i][3] || '').trim();
      const rowRms = String(data[i][2] || '').trim().toUpperCase();
      const rowNorm = normalizeAuthStr(rowStore);
      const byNameStore = rowNorm ? (liveByName[rowNorm] || null) : null;
      let liveStore = byNameStore;
      if (!liveStore && isValidUniqueRms(rowRms) && !auditAmbiguousRms[rowRms] && liveByRms[rowRms]) {
        const candidateByRms = liveByRms[rowRms];
        const candNorm = normalizeAuthStr(candidateByRms.nombre);
        if (!rowStore || candNorm === rowNorm || !auditStoreNamesSet[candNorm]) {
          liveStore = candidateByRms;
        }
      }
      const resolvedTienda = byNameStore ? byNameStore.nombre : (rowStore || (liveStore ? liveStore.nombre : ''));
      const resolvedRms = (liveStore && liveStore.rms) || data[i][2] || '';
      if (!isAdmin && !isStoreAllowedForUser(allowedMap, resolvedTienda, resolvedRms)) {
        continue;
      }
      records.push({
        excelRow: data[i][16] || null,
        timestamp: data[i][0],
        cuenta: (liveStore && liveStore.cuenta) || data[i][1],
        rms: resolvedRms,
        tienda: resolvedTienda,
        mesa: data[i][4],
        posicion: data[i][5],
        modelo: data[i][6],
        codigo: data[i][7],
        imei: data[i][8],
        tipologia: data[i][9],
        tipoAccion: data[i][10],
        motivoCambio: data[i][11],
        modeloAnterior: data[i][12],
        imeiAnterior: data[i][13],
        observacionCambio: data[i][14],
        usuario: (liveStore && liveStore.usuario) || data[i][15]
      });
    }
    return { success: true, source: 'google_sheets_audit', records: records, tiendas: liveStoresRes.stores, hasLiveTiendas: liveStoresRes.hasSheet };
  } catch (err) {
    const errMsg = 'Error leyendo Google Sheets: ' + err.toString();
    return { success: false, message: errMsg, error: errMsg };
  }
}

function handleGetLdusStockStatus(ss) {
  try {
    const sheet = getLdusStockSheet(ss);
    if (!sheet) {
      return { success: true, exists: false, totalRows: 0, message: 'La pestaña LDUS DUMMY STOCK no existe aún en Google Sheets.' };
    }
    const total = Math.max(0, sheet.getLastRow() - 1);
    let filled = 0;
    if (total > 0) {
      const vals = sheet.getRange(2, 7, total, 1).getValues();
      for (let i = 0; i < vals.length; i++) {
        if (String(vals[i][0] || '').trim()) filled++;
      }
    }
    return {
      success: true,
      exists: true,
      tabName: sheet.getName(),
      totalRows: total,
      filledImeis: filled,
      pendingImeis: total - filled,
      message: `Pestaña activa: '${sheet.getName()}'. Total registros: ${total}, Rellenados: ${filled}, Pendientes: ${total - filled}.`
    };
  } catch (err) {
    return { success: false, message: 'Error consultando estado de LDUS STOCK: ' + err.toString() };
  }
}

function handleInitLdusStockSheet(ss, data) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(30000);
    const rows = Array.isArray(data.rows) ? data.rows : [];
    if (rows.length === 0) {
      return { success: false, message: 'No se recibieron filas para insertar.' };
    }

    const headers = [
      'Retailer', 'StoreCode', 'Tienda', 'Nº mesas', 'Mesa', 'Producto (listado)',
      'IMEI', 'Estado', 'Otros IMEI (unidades adicionales)', 'Observación',
      'Tipo Acción', 'Usuario Modificación', 'Fecha Modificación'
    ];

    // Modo atómico con hoja temporal (__STAGING): nunca borra 'LDUS DUMMY STOCK' hasta completar todos los bloques
    if (data.stagingMode) {
      const stagingName = 'LDUS DUMMY STOCK__STAGING';
      let staging = ss.getSheetByName(stagingName);
      if (!staging) {
        staging = ss.insertSheet(stagingName);
      }
      if (Number(data.chunkIndex) === 0 || data.clearExisting) {
        if (data.clearExisting && data.confirmClear !== true) {
          return { success: false, message: 'Se requiere confirmClear: true para reemplazar la tabla maestra.' };
        }
        staging.clear();
        staging.appendRow(headers);
      } else if (staging.getLastRow() === 0) {
        staging.appendRow(headers);
      }

      const normalizedChunk = rows.map(r => {
        const copy = Array.isArray(r) ? r.slice() : [];
        if (copy.length > 6) copy[6] = normalizePlainImei(copy[6]);
        if (copy.length > 8) copy[8] = normalizePlainImei(copy[8]);
        return copy;
      });
      const stStartRow = staging.getLastRow() + 1;
      if (normalizedChunk[0].length >= 7) {
        staging.getRange(stStartRow, 7, normalizedChunk.length, 1).setNumberFormat('@');
      }
      if (normalizedChunk[0].length >= 9) {
        staging.getRange(stStartRow, 9, normalizedChunk.length, 1).setNumberFormat('@');
      }
      staging.getRange(stStartRow, 1, normalizedChunk.length, normalizedChunk[0].length).setValues(normalizedChunk);

      if (!data.isFinalChunk) {
        return {
          success: true,
          staged: true,
          message: `Bloque ${Number(data.chunkIndex || 0) + 1} preparado en staging (${staging.getLastRow() - 1} filas acumuladas).`,
          totalRows: staging.getLastRow() - 1
        };
      }

      const allStaged = getFastValues(staging);
      if (allStaged.length < 2) {
        return { success: false, message: 'El staging final está vacío; se aborta la sustitución para proteger los datos.' };
      }

      // Búsqueda exacta para evitar colisionar nunca con la propia hoja __STAGING
      let master = ss.getSheetByName('LDUS DUMMY STOCK') || ss.getSheetByName('LDUS DUMMY STORE');
      if (!master) {
        master = ss.insertSheet('LDUS DUMMY STOCK');
      }
      if (master.getSheetId() === staging.getSheetId()) {
        throw new Error('Colisión interna: master y staging apuntan a la misma hoja');
      }
      master.clear();
      if (allStaged[0].length >= 7) {
        master.getRange(1, 7, allStaged.length, 1).setNumberFormat('@');
      }
      if (allStaged[0].length >= 9) {
        master.getRange(1, 9, allStaged.length, 1).setNumberFormat('@');
      }
      master.getRange(1, 1, allStaged.length, allStaged[0].length).setValues(allStaged);
      SpreadsheetApp.flush();
      if (master.getSheetId() !== staging.getSheetId()) {
        try { ss.deleteSheet(staging); } catch (delStErr) { console.warn('Aviso eliminando staging:', delStErr); }
      }

      return {
        success: true,
        atomicSwap: true,
        message: `Reemplazo atómico completado en 'LDUS DUMMY STOCK'. Total filas en hoja: ${master.getLastRow()}.`,
        totalRows: master.getLastRow()
      };
    }

    // Modo legado protegido (búsqueda exacta sin colisión __STAGING)
    let sheet = ss.getSheetByName('LDUS DUMMY STOCK') || ss.getSheetByName('LDUS DUMMY STORE');
    if (!sheet) {
      sheet = ss.insertSheet('LDUS DUMMY STOCK');
    }

    if (data.clearExisting) {
      if (data.confirmClear !== true) {
        return { success: false, message: 'Borrado rechazado: falta confirmClear: true.' };
      }
      sheet.clear();
    }

    if (sheet.getLastRow() === 0) {
      sheet.appendRow(headers);
    }

    const normalizedDirect = rows.map(r => {
      const copy = Array.isArray(r) ? r.slice() : [];
      if (copy.length > 6) copy[6] = normalizePlainImei(copy[6]);
      if (copy.length > 8) copy[8] = normalizePlainImei(copy[8]);
      return copy;
    });
    const startRow = sheet.getLastRow() + 1;
    if (normalizedDirect[0].length >= 7) {
      sheet.getRange(startRow, 7, normalizedDirect.length, 1).setNumberFormat('@');
    }
    if (normalizedDirect[0].length >= 9) {
      sheet.getRange(startRow, 9, normalizedDirect.length, 1).setNumberFormat('@');
    }
    sheet.getRange(startRow, 1, normalizedDirect.length, normalizedDirect[0].length).setValues(normalizedDirect);

    return {
      success: true,
      message: `Se insertaron ${rows.length} filas en 'LDUS DUMMY STOCK'. Total filas en hoja: ${sheet.getLastRow()}.`,
      totalRows: sheet.getLastRow()
    };
  } catch (err) {
    return { success: false, message: 'Error inicializando hoja: ' + err.toString() };
  } finally {
    lock.releaseLock();
  }
}

// ==================================================
// SINCRONIZACIÓN DE TIENDAS MM (110 CON MESA) EN HOJA 'Tiendas'
// Actualiza Media Puerto Sagunto (MIESD03195) y añade Media Ponferrada (CES005180)
// Puede ejecutarse directamente desde el editor de Apps Script o vía Webhook
// ==================================================
function syncMissingMMStoresToSheet(ss) {
  if (!ss) ss = SpreadsheetApp.openById(CONFIG.SS_ID);
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
    const sheet = getSheetDefensive(ss, 'Tiendas');
    if (!sheet) return { success: false, message: 'Hoja "Tiendas" no encontrada en la hoja de cálculo.' };

    const data = sheet.getDataRange().getValues();
    let saguntoUpdated = false;
    let saguntoRow = 0;
    let ponferradaExists = false;
    let ponferradaRow = 0;

    for (let i = 1; i < data.length; i++) {
      const rms = String(data[i][0] || '').trim();
      const tienda = String(data[i][2] || '').trim().toLowerCase();

      // 1. Media Puerto Sagunto (MIESD03195) -> Activar Mesa: 1, Top Table: 1, Tipo de mesa: 4.5
      if (rms === 'MIESD03195' || tienda.includes('sagunto')) {
        saguntoRow = i + 1;
        sheet.getRange(saguntoRow, 5).setValue(1);     // Col E (5): Mesa
        sheet.getRange(saguntoRow, 8).setValue(1);     // Col H (8): Top Table
        sheet.getRange(saguntoRow, 12).setValue(4.5);  // Col L (12): Tipo de mesa
        saguntoUpdated = true;
      }

      // 2. Ajustes según Hoja de ruta (Barakaldo, Majadahonda, Málaga, Toledo)
      if (rms === 'MIESS00030') { // Media Barakaldo-Bilbao -> 2 Mesas
        sheet.getRange(i + 1, 5).setValue(2);
      }
      if (rms === 'MIESD00190') { // Media Majadahonda -> 2 Mesas
        sheet.getRange(i + 1, 5).setValue(2);
      }
      if (rms === 'MIESO00041') { // Media Malaga -> 2 Mesas
        sheet.getRange(i + 1, 5).setValue(2);
      }
      if (rms === 'MIESD00199') { // Media Toledo -> 1 Mesa
        sheet.getRange(i + 1, 5).setValue(1);
      }

      // 3. Comprobar si Media Ponferrada ya existe
      if (rms === 'CES005180' || tienda.includes('ponferrada')) {
        ponferradaExists = true;
        ponferradaRow = i + 1;
      }
    }

    let ponferradaAdded = false;
    if (!ponferradaExists) {
      // Estructura: Codigo RMS | Cuenta | Tienda | USUARIO | Mesa | Columna | Wall | Top Table | Lightbox Column | Lightbox Wall | Url Guia | Tipo de mesa | AM
      const newStoreRow = [
        'CES005180',
        'MM',
        'Media Ponferrada',
        'Francisco Paz',
        1,
        0,
        0,
        1,
        0,
        0,
        '',
        4.5,
        'Luis Angel Minguez'
      ];
      sheet.appendRow(newStoreRow);
      ponferradaAdded = true;
      ponferradaRow = sheet.getLastRow();
    }

    SpreadsheetApp.flush();

    const resultMsg = `Sincronización finalizada: ` +
      (saguntoUpdated ? `Media Puerto Sagunto activada en fila ${saguntoRow} (Mesa=1). ` : `Media Puerto Sagunto no requirió cambio. `) +
      (ponferradaAdded ? `Media Ponferrada añadida en fila ${ponferradaRow} (Mesa=1).` : `Media Ponferrada ya existía en fila ${ponferradaRow}.`);

    Logger.log(resultMsg);
    return {
      success: true,
      message: resultMsg,
      saguntoUpdated: saguntoUpdated,
      saguntoRow: saguntoRow,
      ponferradaAdded: ponferradaAdded,
      ponferradaExists: ponferradaExists,
      ponferradaRow: ponferradaRow
    };
  } catch (err) {
    Logger.log('Error en syncMissingMMStoresToSheet: ' + err.toString());
    return { success: false, message: 'Error al sincronizar tiendas MM: ' + err.toString() };
  } finally {
    try { lock.releaseLock(); } catch(e) {}
  }
}


