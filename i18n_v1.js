(function() {
    'use strict';

    const STORAGE_KEY = 'xiaomi_app_lang';
    if (typeof window.I18N_INCLUDE_PLANOGRAM === 'undefined') {
        window.I18N_INCLUDE_PLANOGRAM = true;
    }

    // Diccionario completo ES -> PT-PT (Português de Portugal)
    // Claves en minúsculas normalizadas (sin espacios duplicados) para búsqueda insensible a mayúsculas/espacios
    const RAW_DICT_ES_PT = {
        // --- Login & Navegación ---
        'inicia sesión con tu cuenta mi': 'Inicia sessão com a tua conta Mi',
        'usuario': 'Utilizador',
        'contraseña': 'Palavra-passe',
        'entrar': 'Entrar',
        'forzar actualización / limpiar caché': 'Forçar atualização / Limpar cache',
        'forzar actualización': 'Forçar Atualização',
        'cerrar sesión': 'Terminar Sessão',
        'instalar app': 'Instalar App',
        'activar alertas': 'Ativar Alertas',
        'salir': 'Sair',
        'estandar': 'Padrão',
        'estándar': 'Padrão',
        'dashboard': 'Dashboard',
        'incidencias': 'Incidências',
        'lanzamientos': 'Lançamentos',
        'tiendas': 'Lojas',
        'control imei': 'Controlo IMEI',
        'control de imeis': 'Controlo de IMEIs',
        'planograma': 'Planograma',
        'mensajes': 'Mensagens',
        'centro de mensajes': 'Centro de Mensagens',

        // --- Dashboard ---
        'panel de reportes y lanzamientos': 'Painel de relatórios e lançamentos',
        'devoluciones (admin)': 'Devoluções (Admin)',
        'devoluciones': 'Devoluções',
        '0 devoluciones': '0 Devoluções',
        'excel': 'Excel',
        'ver': 'Ver',
        'pendientes': 'Pendentes',
        'faltantes': 'Em falta',
        'resumen incidencias': 'Resumo de Incidências',
        'reportes totales': 'Relatórios Totais',
        'abierta': 'Em aberto',
        'abiertas': 'Em aberto',
        'gestionado': 'Em gestão',
        'gestionados': 'Em gestão',
        'solucionado': 'Resolvido',
        'solucionados': 'Resolvido',
        'incidencias por categoría': 'Incidências por Categoria',
        'mobiliario': 'Mobiliário',
        'dispositivo': 'Equipamento',
        'pantalla digital': 'Ecrã Digital',
        'lonas': 'Lonas',
        'progreso de lanzamientos': 'Progresso de Lançamentos',
        'cuentas': 'Contas',
        'usuarios': 'Utilizadores',
        'asignadas': 'Atribuídas',
        'realizadas': 'Realizadas',
        'avance total': 'Progresso Total',
        'descargar informe excel': 'Descarregar relatório Excel',
        'abrir módulo de devoluciones': 'Abrir módulo de devoluções',
        'ver tiendas con imeis pendientes': 'Ver lojas com IMEIs pendentes',
        'recargar': 'Recarregar',

        // --- Reportes / Incidencias ---
        'modo edición: modificando un reporte ya existente.': 'MODO DE EDIÇÃO: A modificar um relatório já existente.',
        'cancelar y crear nuevo': 'Cancelar e criar novo',
        'cuenta': 'Conta',
        'cargando cuentas...': 'A carregar contas...',
        'centro': 'Loja / Centro',
        'primero elige cuenta': 'Primeiro escolhe a conta',
        'categoría': 'Categoria',
        'lona': 'Lona',
        'subcategoría': 'Subcategoria',
        'columna': 'Coluna',
        'muro': 'Parede',
        'mesa': 'Mesa',
        'suelo': 'Chão',
        'lineal': 'Linear',
        'otros': 'Outros',
        'motivo': 'Motivo',
        'idioma': 'Idioma',
        'no recibido': 'Não recebido',
        'deterioro': 'Deterioração',
        'iluminación': 'Iluminação',
        'alarmado': 'Alarme',
        'artículos y cantidad': 'Artigos e Quantidade',
        'buscando modelos...': 'A pesquisar modelos...',
        'ningún modelo añadido aún.': 'Nenhum modelo adicionado ainda.',
        'comentarios': 'Comentários',
        '¿dónde enviar el material?': 'Onde enviar o material?',
        'seleccione destino...': 'Selecione o destino...',
        'tienda': 'Loja',
        'gpv': 'GPV',
        'recoger en almacén': 'Recolher em armazém',
        'no se necesita enviar material': 'Não é necessário enviar material',
        'recuerda añadir al menos 1 artículo en la caja de la izquierda.': 'Lembra-te de adicionar pelo menos 1 artigo na caixa à esquerda.',
        'reporte fotográfico': 'Relatório Fotográfico',
        'reporte fotográfico *': 'Relatório fotográfico *',
        'abrir cámara': 'Abrir Câmara',
        'abrir galería': 'Abrir Galeria',
        'subiendo fotos...': 'A carregar fotografias...',
        'enviar reporte de mobiliario': 'Enviar Relatório de Mobiliário',
        'comentario *': 'Comentário *',
        'enviar reporte de pantalla digital': 'Enviar Relatório de Ecrã Digital',
        'tipología': 'Tipologia',
        'ldu': 'LDU',
        'dummy': 'Dummy',
        'posm': 'POSM',
        'cambio de terminal': 'Troca de equipamento',
        'dañado': 'Danificado',
        'incorrecto': 'Incorreto',
        'robado': 'Roubado',
        'seleccione modelo...': 'Selecione o modelo...',
        'ningún modelo añadido.': 'Nenhum modelo adicionado.',
        'subiendo...': 'A carregar...',
        'confirmar y enviar reporte': 'Confirmar e Enviar Relatório',
        'top table': 'Top Table',
        'lightbox column': 'Lightbox Column',
        'lightbox wall': 'Lightbox Wall',
        'medidas': 'Medidas',
        'roto': 'Partida',
        'modelo y cantidad': 'Modelo e Quantidade',
        'comentarios adicionales': 'Comentários adicionais',
        'cámara': 'Câmara',
        'galería': 'Galeria',
        'historial de reportes': 'Histórico de Relatórios',
        'todas cuentas': 'Todas as Contas',
        'todos tipos': 'Todos os Tipos',
        'todos usuarios': 'Todos os Utilizadores',
        'todos estados': 'Todos os Estados',
        'fecha': 'Data',
        'tipo': 'Tipo',
        'tiempo': 'Tempo',
        'estado': 'Estado',
        'acciones': 'Ações',
        'cantidad': 'Quantidade',
        'escribe aquí cualquier detalle necesario...': 'Escreve aqui qualquer detalhe necessário...',
        'describe la incidencia de la pantalla...': 'Descreve a incidência do ecrã...',
        'nombre del artículo...': 'Nome do artigo...',
        'escribir modelo...': 'Escrever modelo...',
        'escribe aquí cualquier detalle...': 'Escreve aqui qualquer detalhe...',
        'todas tiendas': 'Todas as Lojas',
        'limpiar filtros': 'Limpar Filtros',
        'exportar a excel los reportes filtrados': 'Exportar para Excel os relatórios filtrados',

        // --- Mensajes ---
        'bandeja': 'Caixa',
        'redactar': 'Redigir',
        'redactar mensaje': 'Redigir Mensagem',
        'enviar a:': 'Enviar para:',
        'cargando destinatarios...': 'A carregar destinatários...',
        'motivo:': 'Motivo:',
        'sin motivo / general': 'Sem motivo / Geral',
        'escribir nuevo motivo...': 'Escrever novo motivo...',
        'especifica el motivo brevemente': 'Especifica o motivo brevemente',
        'contenido (max. 200 caracteres):': 'Conteúdo (Máx. 200 caracteres):',
        'escribe tu mensaje aquí...': 'Escreve a tua mensagem aqui...',
        'enviar mensaje': 'Enviar Mensagem',
        'bandeja de mensajes': 'Caixa de Mensagens',
        'marcar todo leído': 'Marcar tudo como lido',
        'recibidos': 'Recebidos',
        'enviados': 'Enviados',
        'no hay mensajes en este filtro.': 'Não existem mensagens neste filtro.',
        'consultando correspondencia...': 'A consultar correspondência...',

        // --- Lanzamientos ---
        'todas': 'Todas',
        'todos': 'Todos',
        'selecciona un lanzamiento para cargar tiendas...': 'Seleciona um lançamento para carregar lojas...',
        'volver': 'Voltar',
        'checklist de tareas': 'Checklist de Tarefas',
        'guía lanzamiento xiaomi 17t series': 'Guia de Lançamento Xiaomi 17T Series',
        'formulario de lanzamiento': 'Formulário de Lançamento',
        '1. lámpara xiaomi 17t series': '1. Lâmpada Xiaomi 17T Series',
        'selecciona...': 'Seleciona...',
        'sí': 'Sim',
        'no': 'Não',
        'no aplica': 'Não aplicável',
        '2. faltantes de ldu según planograma': '2. LDUs em falta segundo planograma',
        'escribe "ninguna" si está todo correcto. (importa el modelo, colores orientativos)': 'Escreve "Nenhuma" se estiver tudo correto. (Importa o modelo, cores orientativas)',
        '3. faltantes de dummy según planograma': '3. Dummies em falta segundo planograma',
        '4. faltantes de ecosistema según planograma': '4. Ecossistema em falta segundo planograma',
        '5. nueva filmina x17 series': '5. Nova película X17 Series',
        'sí, me falta': 'Sim, falta-me',
        'no, la tengo': 'Não, já a tenho',
        '6. lonas': '6. Lonas',
        'instaladas': 'Instaladas',
        'faltan': 'Em falta',
        '7. lightbox wall': '7. Lightbox Wall',
        'instalado': 'Instalado',
        'falta': 'Em falta',
        '8. lightbox column': '8. Lightbox Column',
        '9. ficha de productos': '9. Ficha de produtos',
        'indica modelos faltantes en "otros" o escribe "todas correctas".': 'Indica modelos em falta em "outros" ou escreve "Todas corretas".',
        '10. escalerilla implantada': '10. Escadinha implantada',
        '11. otras incidencias / comentarios': '11. Outras incidências / Comentários',
        '12. reporte fotográfico (2 o 3 fotos)': '12. Relatório Fotográfico (2 ou 3 fotos)',
        'muestra la implantación completa con todos los elementos (no solo las ldus), como en la foto de referencia.': 'Mostra a implantação completa com todos os elementos (não só os LDUs), como na fotografia de referência.',
        'enviar formulario': 'Enviar Formulário',
        'historial de lanzamientos (reportadas)': 'Histórico de Lançamentos (Reportados)',
        'ej: falta 17t pro blue...': 'Ex.: Falta 17T Pro Blue...',
        'ej: falta 17t black... o escribe ninguna': 'Ex.: Falta 17T Black... ou escreve Nenhuma',
        'ej: falta watch s5... o escribe ninguna': 'Ex.: Falta Watch S5... ou escreve Nenhuma',
        'ej: todas correctas': 'Ex.: Todas corretas',
        'comentarios adicionales...': 'Comentários adicionais...',

        // --- Tiendas & Sumatorio Mobiliario ---
        'tiendas disponibles': 'Lojas Disponíveis',
        'consulta el listado de tiendas asignadas y utiliza los filtros para buscar.': 'Consulta a listagem de lojas atribuídas e utiliza os filtros para pesquisar.',
        'sumatorio de tiendas por mobiliario': 'Somatório de Lojas por Mobiliário',
        'solo administrador': 'Apenas Administrador',
        'resumen cuantitativo de implantación según mobiliario (mesas, columnas, walls y cabeceras eci) con filtros interactivos.': 'Resumo quantitativo de implantação por mobiliário (Mesas, Colunas, Walls e Cabeceiras ECI) com filtros interativos.',
        'cuenta / retail:': 'Conta / Retail:',
        'todas las cuentas': 'Todas as Contas',
        'zona / región:': 'Zona / Região:',
        'todas las zonas': 'Todas as Zonas',
        'ver tiendas abajo': 'Ver Lojas Abaixo',
        'mostrando': 'A mostrar',
        'de': 'de',
        'tipo de mobiliario': 'Tipo de Mobiliário',
        'tiendas con mueble': 'Lojas com Móvel',
        '% implantación': '% Implantação',
        'unidades totales': 'Unidades Totais',
        'desglose de implantación': 'Detalhe de Implantação',
        'promedio / tienda': 'Média / Loja',
        'mix de equipamiento por tienda': 'Mix de Equipamento por Loja',
        'todos los usuarios': 'Todos os Utilizadores',
        'exportar excel': 'Exportar Excel',
        'restablecer filtros a todas las cuentas y zonas': 'Repor filtros para Todas as Contas e Zonas',
        'aplicar los filtros seleccionados al listado de tiendas de abajo': 'Aplicar os filtros selecionados à listagem de lojas abaixo',
        'exportar a excel las tiendas filtradas y sus terminales': 'Exportar para Excel as lojas filtradas e os seus equipamentos',
        'ver planograma 3d': 'Ver Planograma 3D',
        'ver imeis': 'Ver IMEIs',
        'sin cuenta': 'Sem Conta',
        'tiendas filtradas': 'Lojas Filtradas',
        'mesas experiencia': 'Mesas Experiência',
        'columnas (lightbox)': 'Colunas (Lightbox)',
        'walls (paredes)': 'Walls (Paredes)',
        'cabeceras eci': 'Cabeceiras ECI',
        'mesa de experiencia xiaomi': 'Mesa de Experiência Xiaomi',
        'mesas centrales (nivel 1, 2 y 3)': 'Mesas centrais (Nível 1, 2 e 3)',
        'columna de experiencia': 'Coluna de Experiência',
        'mueble columna con lightbox': 'Móvel Coluna com Lightbox',
        'wall de experiencia': 'Wall de Experiência',
        'mural retroiluminado lightbox wall': 'Mural retroiluminado Lightbox Wall',
        'cabecera gran formato eci': 'Cabeceira Grande Formato ECI',
        'expositor de cabecera oficial en centros eci': 'Expositor de cabeceira oficial em centros ECI',
        'casos especiales singulares': 'Casos Especiais Singulares',
        'sin implantación': 'Sem implantação',

        // --- Control de IMEIs ---
        'control de imeis por tienda': 'Controlo de IMEIs por Loja',
        'gestión de terminales ldu y dummies organizados por muebles con sincronización directa.': 'Gestão de equipamentos LDU e Dummies organizados por móveis com sincronização direta.',
        'añadir terminal': 'Adicionar Equipamento',
        'ver devoluciones': 'Ver Devoluções',
        'sincronizar': 'Sincronizar',
        'gpv / gestor': 'GPV / Gestor',
        'todos los gpvs': 'Todos os GPVs',
        'buscar tienda / centro': 'Pesquisar Loja / Centro',
        'lista': 'Lista',
        '-- selecciona una tienda / centro --': '-- Seleciona uma Loja / Centro --',
        'filtro tipologia': 'Filtro Tipologia',
        'filtro tipología': 'Filtro Tipologia',
        'todos (ldus y dummies)': 'Todos (LDUs e Dummies)',
        'solo ldus': 'Apenas LDUs',
        'solo dummies': 'Apenas Dummies',
        'ldus sin imei (pendientes)': 'LDUs Sem IMEI (Pendentes)',
        'ldus con imei': 'LDUs Com IMEI',
        'búsqueda rápida': 'Pesquisa Rápida',
        'muebles': 'Móveis',
        'total ldus': 'Total LDUs',
        'ldus con imei': 'LDUs com IMEI',
        'ldus vacíos (pendientes)': 'LDUs Vazios (Pendentes)',
        'dummies (sin imei)': 'Dummies (Sem IMEI)',
        'imeis': 'IMEIs',
        'selecciona una tienda / centro': 'Seleciona uma Loja / Centro',
        'por favor, elige una tienda en el selector superior para consultar sus mesas de exposición y gestionar los imeis de los terminales.': 'Por favor, escolhe uma loja no seletor superior para consultar as suas mesas de exposição e gerir os IMEIs dos equipamentos.',
        'sin terminales cargados en ldus dummy stock': 'Sem equipamentos carregados em LDUS DUMMY STOCK',
        'no se encontraron terminales con los filtros seleccionados.': 'Não foram encontrados equipamentos com os filtros selecionados.',
        'posición': 'Posição',
        'dispositivo / modelo': 'Equipamento / Modelo',
        'imei / guardar': 'IMEI / Guardar',
        'reporte': 'Relatório',
        'sin imei (dummy)': 'Sem IMEI (Dummy)',
        'introduce imei...': 'Introduz IMEI...',
        'guardar': 'Guardar',
        'no requiere': 'Não requer',
        'cambio modelo': 'Troca Modelo',
        'rotura': 'Avaria',
        'robo': 'Roubo',
        'modificado': 'Modificado',
        'asignado': 'Atribuído',
        'vacío': 'Vazio',
        'completa': 'Completa',
        'columnas': 'Colunas',
        'cabecera eci': 'Cabeceira ECI',
        'escalerilla eci': 'Escadinha ECI',
        'lineal wearables': 'Linear Wearables',
        'escribe para buscar tienda o rms...': 'Escreve para pesquisar loja ou RMS...',
        'buscar modelo o imei...': 'Pesquisar modelo ou IMEI...',
        'borrar búsqueda': 'Limpar pesquisa',
        'abrir selector modal con buscador': 'Abrir seletor modal com pesquisa',
        'escanear imei o código de barras con la cámara': 'Ler IMEI ou código de barras com a câmara',
        'dar de alta un nuevo terminal en la mesa de la tienda seleccionada (se añade a ldus dummy stock)': 'Registar um novo equipamento na mesa da loja selecionada (adicionado a LDUS DUMMY STOCK)',
        'ver tabla de terminales devueltos en la pestaña devoluciones de google sheets': 'Ver tabela de equipamentos devolvidos no separador DEVOLUCIONES do Google Sheets',
        'sincronizar directamente en segundo plano con google sheets (mayús+clic para re-volcado completo)': 'Sincronizar diretamente em segundo plano com o Google Sheets (Shift+Clique para recarregamento completo)',
        'exportar a excel los terminales de la tienda seleccionada o tiendas filtradas': 'Exportar para Excel os equipamentos da loja selecionada ou lojas filtradas',
        'guardar cambios de esta línea y sincronizar con feishu': 'Guardar alterações desta linha e sincronizar com a nuvem',

        // --- Modales Fase 1 ---
        'validación de lanzamiento': 'Validação de Lançamento',
        'tienda:': 'Loja:',
        'lanzamiento:': 'Lançamento:',
        'comentario / observación:': 'Comentário / Observação:',
        'describe el estado o cambios...': 'Descreve o estado ou alterações...',
        'nuevas fotografías (sustituirán las anteriores):': 'Novas fotografias (substituirão as anteriores):',
        'cancelar': 'Cancelar',
        'guardar cambios': 'Guardar Alterações',
        'desglose del reporte': 'Detalhe do Relatório',
        'historial detallado': 'Histórico Detalhado',
        'todas las tiendas': 'Todas as Lojas',
        'todos los tipos': 'Todos os Tipos',
        'lanzamiento': 'Lançamento',
        'todos los estados': 'Todos os Estados',
        'fecha/ref': 'Data/Ref',
        'resumen de selección': 'Resumo de Seleção',
        'marcar incidencia como resuelta': 'Marcar incidência como resolvida',
        'tienda / centro': 'Loja / Centro',
        'categoría / ruta': 'Categoria / Rota',
        'ver detalles': 'Ver Detalhes',
        'editar': 'Editar',
        'resolver': 'Resolver',
        'cargar evidencias para solucionar': 'Carregar evidências para resolver',
        'subir foto de solución (obligatorio)': 'Carregar Fotografia de Solução (Obrigatório)',
        'confirmar solucionado': 'Confirmar Resolvido',
        'seleccionar centro': 'Selecionar Centro',
        'buscar por nombre o rms...': 'Pesquisar por nome ou RMS...',
        'reporte de terminal y devolución': 'Relatório de Equipamento e Devolução',
        'actualiza': 'Atualiza',
        'y registra en': 'e regista em',
        'de google sheets': 'do Google Sheets',
        'selecciona la mesa / puesto que vas a cambiar:': 'Seleciona a Mesa / Posição que vais alterar:',
        '-- elige qué terminal de la tienda se sustituye --': '-- Escolhe qual o equipamento da loja a substituir --',
        'ubicación:': 'Localização:',
        'dispositivo a retirar (devolución):': 'Equipamento a retirar (Devolução):',
        'imei del terminal a retirar / devolver:': 'IMEI do equipamento a retirar / devolver:',
        'introduce o confirma imei retirado (15 dígitos)...': 'Introduz ou confirma o IMEI retirado (15 dígitos)...',
        'se registrará como imei devuelto en la pestaña': 'Será registado como IMEI devolvido no separador',
        'motivo / tipo de acción': 'Motivo / Tipo de Ação',
        'devolución': 'Devolução',
        'retirada a devoluciones': 'Retirada para Devoluções',
        'rotura / dañado': 'Avaria / Danificado',
        'sustituir averiado': 'Substituir avariado',
        'robo / pérdida': 'Roubo / Perda',
        'sustitución en mesa': 'Substituição em mesa',
        'nuevo modelo de sustitución (entra en mesa)': 'Novo Modelo de Substituição (Entra em Mesa)',
        'escribe para buscar modelo o sku (ej. note 15, watch, x18)...': 'Escreve para pesquisar modelo ou SKU (ex.: Note 15, Watch, X18)...',
        'escribe el nombre del nuevo modelo...': 'Escreve o nome do novo modelo...',
        'tipología del terminal entrante': 'Tipologia do Equipamento Entrante',
        'ldu (operativo con imei / s/n)': 'LDU (Operacional com IMEI / S/N)',
        'dummy (maqueta sin imei)': 'Dummy (Maquete sem IMEI)',
        'nuevo imei del terminal (entra en mesa)': 'Novo IMEI do Equipamento (Entra em Mesa)',
        'introduce nuevo imei (15 dígitos)...': 'Introduz o novo IMEI (15 dígitos)...',
        'este nuevo imei y modelo reemplazarán al anterior en la pestaña': 'Este novo IMEI e modelo substituirão o anterior no separador',
        'de google sheets.': 'do Google Sheets.',
        'detalle / observaciones del cambio (opcional):': 'Detalhe / Observações da Alteração (Opcional):',
        'motivo concreto, albarán de entrega, parte de incidencia o notas...': 'Motivo concreto, guia de remessa, relatório de incidência ou notas...',
        'sincronización en la nube:': 'Sincronização na nuvem:',
        'se creará una nueva fila con el terminal retirado e imei.': 'Será criada uma nova linha com o equipamento retirado e IMEI.',
        'se sustituirá toda la fila con el nuevo modelo e imei (o se añadirá si no existía).': 'Será substituída toda a linha com o novo modelo e IMEI (ou adicionada se não existia).',
        'guardar y rellenar en google sheets': 'Guardar e Preencher no Google Sheets',
        'añadir terminal a mesa': 'Adicionar Equipamento à Mesa',
        '· alta en': '· Registo em',
        'mesa / mueble *': 'Mesa / Móvel *',
        'tipología *': 'Tipologia *',
        'ldu (operativo con imei)': 'LDU (Operacional com IMEI)',
        'dummy (maqueta)': 'Dummy (Maquete)',
        'modelo que entra en tienda *': 'Modelo que entra em loja *',
        'escribe para buscar modelo...': 'Escreve para pesquisar modelo...',
        'escribe el modelo exacto (ej. xiaomi 18 pro max)...': 'Escreve o modelo exato (ex.: Xiaomi 18 Pro Max)...',
        'imei o número de serie (s/n)': 'IMEI ou Número de Série (S/N)',
        'introduce o escanea imei / s/n...': 'Introduz ou lê IMEI / S/N...',
        'observación (opcional)': 'Observação (Opcional)',
        'ej. nueva implantación xiaomi 18 pro series...': 'Ex.: Nova implantação Xiaomi 18 Pro Series...',
        'añadir a google sheets': 'Adicionar ao Google Sheets',
        'registro de terminales devueltos': 'Registo de Equipamentos Devolvidos',
        'datos sincronizados en vivo con la pestaña': 'Dados sincronizados em direto com o separador',
        'descargar excel (.xlsx)': 'Descarregar Excel (.xlsx)',
        'descargar excel': 'Descarregar Excel',
        'actualizar': 'Atualizar',
        'abrir google sheets': 'Abrir Google Sheets',
        'cargando devoluciones desde google sheets...': 'A carregar devoluções do Google Sheets...',
        'buscar por tienda, modelo retirado, imei o usuario...': 'Pesquisar por loja, modelo retirado, IMEI ou utilizador...',
        '¡nueva actualización disponible!': 'Nova Atualização Disponível!',
        'se ha publicado una nueva versión con mejoras y optimizaciones. pulsa a continuación para aplicar los últimos cambios.': 'Foi publicada uma nova versão com melhorias e otimizações. Clica abaixo para aplicar as últimas alterações.',
        'actualizar ahora': 'Atualizar Agora',
        'más tarde': 'Mais tarde',
        'réplica en google sheets: ldus dummy stock': 'Réplica no Google Sheets: LDUS DUMMY STOCK',
        'base de datos en la nube sin restricciones de permisos': 'Base de dados na nuvem sem restrições de permissões',
        'hoja de google vinculada a la app': 'Folha do Google ligada à App',
        'abrir hoja en google': 'Abrir Folha no Google',
        'consultando estado...': 'A consultar estado...',
        '¿cómo funciona la réplica en google sheets?': 'Como funciona a réplica no Google Sheets?',
        'cerrar': 'Fechar',
        'comprobar estado': 'Verificar Estado',
        'replicar base en google sheets': 'Replicar Base no Google Sheets',
        'tiendas con imeis pendientes': 'Lojas com IMEIs Pendentes',
        'selecciona una tienda para abrir directamente su planograma y rellenar los datos': 'Seleciona uma loja para abrir diretamente e preencher os dados',
        'buscar por nombre de tienda, cuenta o rms...': 'Pesquisar por nome de loja, conta ou RMS...',
        'escanear imei / s/n': 'Ler IMEI / S/N',
        'barras (imei), pantalla de reloj/pulsera/pad (s/n) o *#06#': 'Barras (IMEI), ecrã de Relógio/Bracelete/Pad (S/N) ou *#06#',
        'imei · barras': 'IMEI · Barras',
        's/n · reloj/band': 'S/N · Relógio/Band',
        'libre': 'Livre',
        'iniciando cámara trasera...': 'A iniciar câmara traseira...',
        'leer números (ocr)': 'Ler números (OCR)',
        'linterna': 'Lanterna',
        'foto / galería': 'Foto / Galeria',
        'auto-guardar al escanear': 'Guardar automaticamente ao ler',
        'cerrar escáner': 'Fechar leitor',
        'limpiar búsqueda': 'Limpar pesquisa',
        'escanear imei o s/n retirado con cámara': 'Ler IMEI ou S/N retirado com a câmara',
        'escanear nuevo imei o s/n con cámara': 'Ler novo IMEI ou S/N com a câmara',
        'escanear imei o código de barras con cámara': 'Ler IMEI ou código de barras com a câmara',
        'encender / apagar linterna': 'Ligar / desligar lanterna',
        'hacer foto nativa o elegir imagen de la galería': 'Tirar fotografia nativa ou escolher imagem da galeria',
        'capturar fotograma y leer dígitos de imei por ocr (ideal para pantalla *#06# o pegatina borrosa)': 'Capturar imagem e ler dígitos de IMEI por OCR (ideal para ecrã *#06# ou autocolante desfocado)',

        // --- Toasts y avisos frecuentes ---
        'cargando motor de exportación pdf...': 'A carregar motor de exportação PDF...',
        'cargando motor de exportación excel...': 'A carregar motor de exportação Excel...',
        '⏳ ya hay una sincronización en curso en segundo plano...': '⏳ Já existe uma sincronização em curso em segundo plano...',
        '🔄 conectando con google sheets en segundo plano...': '🔄 A ligar ao Google Sheets em segundo plano...',
        '❌ no se pudo verificar el estado de ldus dummy stock en la nube. sincronización cancelada por seguridad.': '❌ Não foi possível verificar o estado de LDUS DUMMY STOCK na nuvem. Sincronização cancelada por segurança.',
        '⛔ solo un administrador puede forzar la reinicialización de la hoja maestra.': '⛔ Apenas um administrador pode forçar a reinicialização da folha principal.',
        'sincronización forzada cancelada.': 'Sincronização forçada cancelada.',
        '📦 preparando carga atómica de base maestra en google sheets...': '📦 A preparar carregamento atómico da base principal no Google Sheets...',
        '⚠️ error de red subiendo cambios locales a google sheets.': '⚠️ Erro de rede ao enviar alterações locais para o Google Sheets.',
        '⚠️ descarga completada, pero algunos cambios locales no pudieron subirse.': '⚠️ Transferência concluída, mas algumas alterações locais não puderam ser enviadas.',
        '❌ error descargando actualizaciones de google sheets.': '❌ Erro ao transferir atualizações do Google Sheets.',
        '⚠️ sincronización en segundo plano:': '⚠️ Sincronização em segundo plano:',
        '⛔ solo un administrador puede replicar la hoja maestra en google sheets.': '⛔ Apenas um administrador pode replicar a folha principal no Google Sheets.',
        'no hay datos en memoria local para transferir.': 'Não existem dados em memória local para transferir.',
        '¡base replicada con éxito en google sheets!': 'Base replicada com sucesso no Google Sheets!',
        'error volcando a google sheets:': 'Erro ao exportar para o Google Sheets:',
        'consultando registros de devolución...': 'A consultar registos de devolução...',
        '✅ ¡excel de devoluciones descargado correctamente!': '✅ Excel de Devoluções descarregado com sucesso!',
        '✅ archivo excel descargado.': '✅ Ficheiro Excel descarregado.',
        'nube verificada: todos los terminales e imeis están al día.': 'Nuvem verificada: Todos os equipamentos e IMEIs estão atualizados.',
        'conectando con la base en la nube...': 'A ligar à base na nuvem...',
        'aviso: base local operativa. los cambios pendientes se sincronizarán al reconectar.': 'Aviso: Base local operacional. As alterações pendentes serão sincronizadas ao voltar a ligar.',
        '¡base de datos de imeis guardada correctamente en local!': 'Base de dados de IMEIs guardada com sucesso localmente!',
        'modal de escáner no encontrado en el dom.': 'Modal do leitor não encontrado no DOM.',
        'la linterna no es compatible en este dispositivo.': 'A lanterna não é compatível com este dispositivo.',
        'sin vídeo en directo: usa "foto / galería" para leer una captura.': 'Sem vídeo em direto: usa "Foto / Galeria" para ler uma captura.',
        'selecciona primero una tienda arriba para añadir un terminal a su mesa.': 'Seleciona primeiro uma loja acima para adicionar um equipamento à sua mesa.',
        'tu sesión ha caducado. por favor, vuelve a iniciar sesión.': 'A tua sessão expirou. Por favor, inicia sessão novamente.',

        // --- FASE 2: Planograma 3D, Inspector 3D y Guía X18 ---
        'planograma oficial • guía lanzamiento xiaomi 18 series': 'Planograma Oficial • Guia de Lançamento Xiaomi 18 Series',
        'distribución 3d interactiva de mesas (clusters 1, 2 y 3), wall, columna, casos especiales, cabecera eci y lineales de wearables.': 'Distribuição 3D interativa de Mesas (Clusters 1, 2 e 3), Wall, Coluna, Casos Especiais, Cabeceira ECI e Lineares de Wearables.',
        'filtrar cuenta:': 'Filtrar Conta:',
        'buscar tienda (auto-detecta mesas, wall, columna o especial):': 'Pesquisar Loja (Deteta automaticamente Mesas, Wall, Coluna ou Especial):',
        'escribe tienda o rms (ej. castellana, ssrr, adeje...)': 'Escreve loja ou RMS (ex.: Castellana, SSRR, Adeje...)',
        'quitar filtro de tienda': 'Limpar filtro de loja',
        'sección / mobiliario guía x18:': 'Secção / Mobiliário Guia X18:',
        'seleccionar planograma / mobiliario...': 'Selecionar Planograma / Mobiliário...',
        '04. cluster 1 mesa | eci y mm': '04. Cluster 1 Mesa | ECI e MM',
        '05-06. cluster 2 mesas | eci y mm (pad 8 / pad 8 pro)': '05-06. Cluster 2 Mesas | ECI e MM (Pad 8 / Pad 8 Pro)',
        '07. cluster 3 mesas | eci y mm (sin/con pad pro)': '07. Cluster 3 Mesas | ECI e MM (Sem/Com Pad Pro)',
        '08. wall y columna | eci y mm': '08. Wall e Coluna | ECI e MM',
        '09. casos especiales (mm adeje 4.0, eci castellana, mm ssrr)': '09. Casos Especiais (MM Adeje 4.0, ECI Castellana, MM SSRR)',
        '10. lineal wearables (mm 9/8/7/6 pos. y eci 6 pos.)': '10. Linear Wearables (MM 9/8/7/6 Pos. e ECI 6 Pos.)',
        '10b. escalerillas smartphones eci (3, 4, 5 y 7 caídas)': '10B. Escadinhas Smartphones ECI (3, 4, 5 e 7 Níveis)',
        '01-03 & 11. cabecera eci (17 tiendas), posm y devoluciones': '01-03 & 11. Cabeceira ECI (17 Lojas), POSM e Devoluções',
        '📊 planograma transpuesto (hoja de ruta)': '📊 Planograma Transposto (Folha de Rota)',
        '1 mesa': '1 Mesa',
        '2 mesas': '2 Mesas',
        '3 mesas': '3 Mesas',
        'carrefour premium': 'Carrefour Premium',
        'cabecera 3d': 'Cabeceira 3D',
        'wall y columna': 'Wall e Coluna',
        'casos especiales': 'Casos Especiais',
        'escalerillas eci': 'Escadinhas ECI',
        'cabecera eci & posm': 'Cabeceira ECI & POSM',
        'transpuesto': 'Transposto',

        // --- Inspector 3D Individual ---
        'visor 3d interactivo •': 'Visor 3D Interativo •',
        'arrastra o gira 360° para inspeccionar': 'Arrasta ou roda 360° para inspecionar',
        'frente (0°)': 'Frente (0°)',
        'perfil (90°)': 'Perfil (90°)',
        'trasera (180°)': 'Traseira (180°)',
        'perfil (270°)': 'Perfil (270°)',
        'giro 360° auto': 'Rotação 360° Auto',
        'cerrar visor': 'Fechar Visor',
        'control de terminal en tienda': 'Controlo de Equipamento em Loja',
        'el modelo': 'O modelo',
        'no figura registrado en el archivo excel de esta tienda.': 'não está registado no ficheiro Excel desta loja.',
        'reportar incidencia': 'Reportar Incidência',
        'ubicaciones en tienda:': 'Localizações em loja:',
        'ubicación mueble': 'Localização Móvel',
        'modelo registrado': 'Modelo Registado',
        'terminal ldu sin imei registrado': 'Equipamento LDU sem IMEI registado',
        'requerido': 'Obrigatório',
        'introduce los 15 dígitos del imei del terminal para asignarlo a esta mesa y sincronizarlo con google sheets:': 'Introduz os 15 dígitos do IMEI do equipamento para o atribuir a esta mesa e sincronizar com o Google Sheets:',
        'guardar imei': 'Guardar IMEI',
        'imei asignado y sincronizado': 'IMEI Atribuído e Sincronizado',
        'copiar': 'Copiar',
        'modificar': 'Modificar',
        'terminal dummy de exposición (no requiere imei operativo)': 'Equipamento Dummy de exposição (não requer IMEI operacional)',
        'reportar incidencia o devolución': 'Reportar Incidência ou Devolução',
        'impacta en ldus dummy stock y devoluciones': 'Afeta LDUS DUMMY STOCK e DEVOLUCIONES',
        'sustituir por otro equipo': 'Substituir por outro equipamento',
        'retirar y devolver': 'Retirar e devolver',
        'rotura / daño': 'Avaria / Dano',
        'pantalla o avería técnica': 'Ecrã ou avaria técnica',
        'sustracción en tienda': 'Furto em loja',
        'último reporte registrado:': 'Último relatório registado:',
        'volumen +/-': 'Volume +/-',
        'botón encendido': 'Botão Ligar/Desligar',
        'sensor infrarrojos ir': 'Sensor de Infravermelhos IR',
        'micrófono cancelación de ruido': 'Microfone de cancelamento de ruído',
        'micrófono principal': 'Microfone principal',
        'puerto usb type-c': 'Porta USB Type-C',
        'altavoz estéreo': 'Altifalante estéreo',
        'zona de carga stylus pen': 'Zona de carregamento Stylus Pen',
        'conector teclado pogo pin': 'Conetor teclado Pogo Pin',
        'escanear código de barras o cámara': 'Ler código de barras ou câmara',

        // --- Controles 3D, ángulos, Destacador y Tiendas Especiales ---
        '0° frontal (cara a)': '0° Frontal (Face A)',
        '90° perfil derecho': '90° Perfil Direito',
        '180° posterior (cara b)': '180° Posterior (Face B)',
        '270° perfil izquierdo': '270° Perfil Esquerdo',
        '35° perspectiva 3d': '35° Perspetiva 3D',
        '35° perspectiva grada': '35° Perspetiva Bancada',
        '90° perfil escalonado': '90° Perfil Escalonado',
        '180° trasera': '180° Traseira',
        '0° frontal 3d': '0° Frontal 3D',
        'giro 360° horizontal': 'Rotação 360° Horizontal',
        'giro horizontal 360°:': 'Rotação Horizontal 360°:',
        'giro 360°': 'Rotação 360°',
        'caras del tótem:': 'Faces do Totem:',
        'top table: on': 'Top Table: ON',
        'top table: off': 'Top Table: OFF',
        'arrastra en horizontal para girar 360° la mesa con volumen real': 'Arrasta na horizontal para rodar 360° a mesa com volume real',
        'arrastra en horizontal para girar 360° el mueble wall con volumen real': 'Arrasta na horizontal para rodar 360° o móvel Wall com volume real',
        'arrastra en horizontal o usa los botones directos para girar 360°': 'Arrasta na horizontal ou usa os botões diretos para rodar 360°',
        'arrastra en horizontal para girar 360° la cabecera eci con volumen real': 'Arrasta na horizontal para rodar 360° a Cabeceira ECI com volume real',
        'arrastra en horizontal para ver el escalonado 3d y los soportes de cada reloj': 'Arrasta na horizontal para ver o escalonado 3D e os suportes de cada relógio',
        'arrastra en horizontal para rotar 360° el destacador oficial leica': 'Arrasta na horizontal para rodar 360° o Destacador Oficial Leica',
        'arrastra en horizontal para girar 360° la mesa premium': 'Arrasta na horizontal para rodar 360° a mesa premium',
        'girar 360 grados horizontalmente alrededor de la mesa': 'Rodar 360 graus horizontalmente em torno da mesa',
        'girar 360 grados en 3d': 'Rodar 360 graus em 3D',
        'girar 360 grados': 'Rodar 360 graus',
        'clic para ampliar diseño top table oficial': 'Clica para ampliar o design Top Table oficial',
        'clic para ampliar diseño top table oficial (1,1m x 0,4m)': 'Clica para ampliar o design Top Table oficial (1,1m x 0,4m)',
        'clic para ampliar gráfica oficial': 'Clica para ampliar o grafismo oficial',
        'clic para ampliar diseño de cabecera eci': 'Clica para ampliar o design de Cabeceira ECI',
        'clic para ampliar top table oficial': 'Clica para ampliar o Top Table Oficial',
        'clic para ampliar top table flagship': 'Clica para ampliar o Top Table Flagship',
        'especificaciones oficiales cabecera eci': 'Especificações oficiais Cabeceira ECI',
        'diseño oficial de cabecera centrado para mesas de experiencia xiaomi retail.': 'Design oficial de cabeceira centrado para mesas de experiência Xiaomi Retail.',
        '(escala proporcional 1,1m × 0,4m)': '(Escala Proporcional 1,1m × 0,4m)',
        'estante retail xiaomi wall': 'ESTANTE RETAIL XIAOMI WALL',
        'mueble retail oficial wall · xiaomi españa': 'MÓVEL RETAIL OFICIAL WALL · XIAOMI IBÉRIA',
        'estante columna': 'ESTANTE COLUNA',
        'tótem columna oficial xiaomi españa': 'TOTEM COLUNA OFICIAL XIAOMI IBÉRIA',
        'cabecera oficial exclusiva xiaomi 18 pro series': 'Cabeceira Oficial Exclusiva Xiaomi 18 Pro Series',
        'fila única en ángulo ergonómico': 'FILA ÚNICA EM ÂNGULO ERGONÓMICO',
        'nuevo': 'NOVO',
        'el corte inglés · escalerilla smartphones': 'EL CORTE INGLÉS · ESCADINHA SMARTPHONES',
        'posición en imei: caída 1 (p1–p3) → caída 2 (p4–p6)...': 'Posição em IMEI: Nível 1 (P1–P3) → Nível 2 (P4–P6)...',
        'peldaño': 'Degrau',
        'ver foto real posm': 'Ver Foto Real POSM',
        'destacador oficial xiaomi 18 pro series · co-engineered with leica': 'Destacador Oficial Xiaomi 18 Pro Series · Co-Engineered with Leica',
        'comparativa entre la foto real del mueble posm y el modelo 3d integrado en el planograma': 'Comparação entre a Foto Real do Móvel POSM e o Modelo 3D Integrado no Planograma',
        'foto real posm': 'FOTO REAL POSM',
        'muestra oficial de producción': 'Amostra Oficial de Produção',
        'detalles físicos del mueble:': 'Detalhes Físicos do Móvel:',
        'panel trasero:': 'Painel Traseiro:',
        'rótulo oficial': 'Rótulo oficial',
        'con escultura de cámara en rojo rubí translúcido.': 'com escultura de câmara em vermelho rubi translúcido.',
        'pastillas de color:': 'Amostras de Cor:',
        'muestras de color encastradas en la base acrílica.': 'Amostras de cor encastradas na base acrílica.',
        'integración 3d planograma': 'INTEGRAÇÃO 3D PLANOGRAMA',
        'guía x18 series': 'Guia X18 Series',
        '¿cómo se integra en la mesa?': 'Como se integra na Mesa?',
        'el destacador se ubica en la': 'O destacador fica localizado na',
        'cara frontal de mesa 1': 'Face Frontal da Mesa 1',
        'dispositivos y wallpapers reales': 'Equipamentos e Wallpapers Reais',
        'dispositivos finales de campaña': 'equipamentos finais de campanha',
        'aplicar en el planograma': 'Aplicar no Planograma',
        'caso especial guía x18': 'Caso Especial Guia X18',
        'tiene cabecera eci': 'Tem Cabeceira ECI',
        'mesa alcampo 3d': 'Mesa Alcampo 3D',
        'mesa crf estándar': 'Mesa CRF Padrão',
        'mesa crf premium': 'Mesa CRF Premium',
        'ver planograma especial': 'Ver Planograma Especial',
        'estándar': 'Padrão',
        'folletos': 'FOLHETOS',
        'cargadores 67w / 120w': 'Carregadores 67W / 120W',
        'fundas & protectores': 'Capas & Protetores',
        'accesorios oficiales': 'Acessórios Oficiais',
        'planograma oficial alcampo (9 tiendas)': 'PLANOGRAMA OFICIAL ALCAMPO (9 LOJAS)',
        'especificaciones mesa alcampo:': 'Especificações Mesa Alcampo:',
        'top table vertical (90°):': 'Top Table Vertical (90°):',
        'merchandising real:': 'Merchandising Real:',
        'estructura sólida:': 'Estrutura Sólida:',
        'planograma oficial carrefour (62 tiendas)': 'PLANOGRAMA OFICIAL CARREFOUR (62 LOJAS)',
        'características mesa carrefour estándar:': 'Características Mesa Carrefour Padrão:',
        'alternar a flagship:': 'Alternar para Flagship:',
        'usa el botón': 'Usa o botão',
        'para ver la cabecera de testero iluminada': 'para ver a cabeceira iluminada',
        'elementos premium exclusivos:': 'Elementos Premium Exclusivos:',
        'top table vertical anclado:': 'Top Table Vertical Fixo:',
        'banner oficial': 'Banner oficial',
        'erguido a 90° + tótem xiaomi iluminado': 'erguido a 90° + Totem Xiaomi iluminado',
        'grada central longitudinal:': 'Bancada Central Longitudinal:',
        'dispositivos separados:': 'Equipamentos Separados:',
        'guía de lanzamiento xiaomi 18 series · planograma 3d': 'Guia de Lançamento Xiaomi 18 Series · Planograma 3D',
        'selecciona una pestaña superior o busca una tienda para visualizar sus': 'Seleciona um separador acima ou pesquisa uma loja para visualizar os seus',
        'mesas 360°': 'Mesas 360°',
        'wall y columnas': 'Wall e Colunas',
        'casos especiales (mm adeje, eci castellana, mm ssrr)': 'Casos Especiais (MM Adeje, ECI Castellana, MM SSRR)',
        'lineal de wearables': 'Linear de Wearables',
        'mesa alcampo (9 tiendas)': 'Mesa Alcampo (9 Lojas)',
        'mesa carrefour (62 tiendas)': 'Mesa Carrefour (62 Lojas)',
        'carrefour premium ★ (cabecera 3d)': 'Carrefour Premium ★ (Cabeceira 3D)',
        'dotación oficial:': 'Dotação oficial:',
        '(4 bloques por cara)': '(4 blocos por face)',
        'reglas guía x18 (1 mesa):': 'Regras Guia X18 (1 Mesa):',
        'top table doble cara:': 'Top Table Dupla Face:',
        'devolución a central (pág. 34):': 'Devolução à central (pág. 34):',
        'reglas guía x18 (2 mesas):': 'Regras Guia X18 (2 Mesas):',
        'pendiente recibir ldu': 'a aguardar receção de LDU',
        'selector de variante mesa 2 (05. con pad 8 vs 06. con pad 8 pro)': 'Seletor de Variante Mesa 2 (05. Com Pad 8 vs 06. Com Pad 8 Pro)',
        'ver ambas variantes': 'Ver Ambas as Variantes',
        'reglas guía x18 (3 mesas):': 'Regras Guia X18 (3 Mesas):',
        'devolución (pág. 34):': 'Devolução (pág. 34):',
        'variante a (sin pad 8 pro)': 'Variante A (Sem Pad 8 Pro)',
        'variante b (con pad 8 pro)': 'Variante B (Com Pad 8 Pro)',
        'variante a': 'VARIANTE A',
        'variante b': 'VARIANTE B',
        'conectado con el inventario de': 'Ligado ao inventário de',
        'directrices oficiales wall & columna:': 'Diretrizes Oficiais Wall & Coluna:',
        '• cartelería superior:': '• Sinalética superior:',
        'ver todos (3)': 'Ver Todos (3)',
        'ver los 5 diseños': 'Ver os 5 designs',
        'ver los 4 diseños': 'Ver os 4 designs',
        'nota guía oficial x18:': 'Nota Guia Oficial X18:',
        'pendiente recibir ldus:': 'A aguardar receção de LDUs:',
        'orden en control de imei:': 'Ordem em Controlo de IMEI:',
        'cabecera eci 3d (5 posiciones con destacador integrado), posm y retirada de ldus': 'Cabeceira ECI 3D (5 Posições com Destacador Integrado), POSM e Recolha de LDUs',
        'pulsa una tienda para cargar su planograma completo': 'Clica numa loja para carregar o seu planograma completo',
        'dotación de campaña xiaomi 18 series': 'Dotação de campanha Xiaomi 18 Series',
        'd-day y entregas (pág. 4):': 'D-Day e Entregas (pág. 4):',
        'nuevos dispositivos:': 'Novos Equipamentos:',
        'posm & cartelería:': 'POSM & Sinalética:',
        'nota wearables:': 'Nota Wearables:',
        'retirada obligatoria según guía oficial (pág. 34)': 'Recolha obrigatória segundo guia oficial (pág. 34)',
        'hoja de ruta transpuesta de campaña': 'Folha de Rota Transposta de Campanha',
        'formato de distribución logística: tiendas en filas, códigos de producto en columnas y cantidades asignadas.': 'Formato de distribuição logística: Lojas em linhas, códigos de produto em colunas e quantidades atribuídas.',
        'total uds': 'Total Un.',
        'totales de campaña:': 'TOTAIS DE CAMPANHA:',
        'multiplicador cluster:': 'Multiplicador cluster:',
        'dispositivo asignado:': 'Equipamento Atribuído:',

        // --- Toasts Fase 2 ---
        '¡imei copiado al portapapeles!': 'IMEI copiado para a área de transferência!',
        '¡imei guardado localmente!': 'IMEI guardado localmente!',
        'planogramas restaurados a valores iniciales de campaña.': 'Planogramas repostos para os valores iniciais de campanha.',
        '¡hoja de ruta descargada con éxito en formato excel!': 'Folha de Rota descarregada com sucesso em formato Excel!'
    };

    // Patrones dinámicos ES -> PT-PT (preservan números, nombres de tienda, modelos, IMEIs)
    const PATTERNS_ES_PT = [
        [/^¡Hola,\s*(.+?)!\s*(✨)?$/i, (_, name, star) => `Olá, ${name}!${star ? ' ' + star : ''}`],
        [/^(\d+)\s+Devoluci(?:ón|ones)$/i, (_, n) => `${n} ${Number(n) === 1 ? 'Devolução' : 'Devoluções'}`],
        [/^\((\d+)\s+disponibles?\)$/i, (_, n) => `(${n} ${Number(n) === 1 ? 'disponível' : 'disponíveis'})`],
        [/^\((\d+)\s+terminales\s*·\s*izq\.\s*a\s*der\.\)$/i, (_, n) => `(${n} equipamentos · esq. para dir.)`],
        [/^\((\d+)\s+terminales\s*·\s*orden\s+zigzag\)$/i, (_, n) => `(${n} equipamentos · ordem ziguezague)`],
        [/^\((\d+)\s+terminales\s*·\s*(\d+)\s+caídas\s*·\s*orden\s+por\s+caída\)$/i, (_, n, c) => `(${n} equipamentos · ${c} níveis · ordem por nível)`],
        [/^\((\d+)\s+terminales\)$/i, (_, n) => `(${n} equipamentos)`],
        [/^(\d+)\s+sin\s+IMEI$/i, (_, n) => `${n} sem IMEI`],
        [/^(\d+)\s+LDUs$/i, (_, n) => `${n} LDUs`],
        [/^(\d+)\s+Dummies$/i, (_, n) => `${n} Dummies`],
        [/^En\s+(\d+)\s+tiendas\s*\(([^)]+)\)$/i, (_, n, pct) => `Em ${n} lojas (${pct})`],
        [/^([^%]+%)\s+del\s+total\s+global\s*\((\d+)\)$/i, (_, pct, tot) => `${pct} do total global (${tot})`],
        [/^([^%]+%)\s+del\s+universo\s+seleccionado$/i, (_, pct) => `${pct} do universo selecionado`],
        [/^(\d+)\s+uds$/i, (_, n) => `${n} un.`],
        [/^(\d+)\s+mesas$/i, (_, n) => `${n} mesas`],
        [/^(\d+)\s+columnas$/i, (_, n) => `${n} colunas`],
        [/^(\d+)\s+muebles$/i, (_, n) => `${n} móveis`],
        [/^(\d+)\s+(tiendas)$/i, (_, n, w) => `${n} ${w && w[0] === 'T' ? 'Lojas' : 'lojas'}`],
        [/^Pos\.\s*(\d+)$/i, (_, n) => `Pos. ${n}`],
        [/^IMEI Asignado:\s*(.+)$/i, (_, v) => `IMEI Atribuído: ${v}`],
        [/^Pendiente de rellenar$/i, () => 'Pendente de preenchimento'],
        [/^Escanear\s*·\s*(.+)$/i, (_, m) => `Ler · ${m}`],
        [/^📊\s*Excel descargado con (\d+) tiendas? filtradas?\.$/i, (_, n) => `📊 Excel descarregado com ${n} ${Number(n) === 1 ? 'loja filtrada' : 'lojas filtradas'}.`],
        [/^📊\s*Excel descargado con (\d+) reportes?\.$/i, (_, n) => `📊 Excel descarregado com ${n} ${Number(n) === 1 ? 'relatório' : 'relatórios'}.`],
        [/^📊\s*Excel descargado \((.+?)\s*·\s*(\d+) terminales\)\.$/i, (_, s, n) => `📊 Excel descarregado (${s} · ${n} equipamentos).`],
        [/^¡IMEI guardado en Google Sheets(.*?)!\s*\((.+)\)$/i, (_, r, m) => `IMEI guardado no Google Sheets${r}! (${m})`],
        [/^¡Línea guardada localmente!\s*\((.+)\)$/i, (_, m) => `Linha guardada localmente! (${m})`],
        [/^✅\s*(.+?)\s+añadido en LDUS DUMMY STOCK \(Fila ([^)]+)\)$/i, (_, m, r) => `✅ ${m} adicionado em LDUS DUMMY STOCK (Linha ${r})`],
        [/^¡Sincronización completada!\s*(\d+)\s+actualizaciones aplicadas desde Google Sheets\.$/i, (_, n) => `Sincronização concluída! ${n} atualizações aplicadas a partir do Google Sheets.`],
        [/^Sincronizando (\d+) terminales con la nube\.\.\.$/i, (_, n) => `A sincronizar ${n} equipamentos com a nuvem...`],
        [/^¡(\d+) terminales guardados y actualizados en Google Sheets \(LDUS DUMMY STOCK\)!$/i, (_, n) => `${n} equipamentos guardados e atualizados no Google Sheets (LDUS DUMMY STOCK)!`],
        [/^⚠️\s*Guardado local OK, pero (\d+) de (\d+) filas fallaron al sincronizar en Google Sheets\.$/i, (_, f, t) => `⚠️ Guardado local OK, mas ${f} de ${t} linhas falharam ao sincronizar no Google Sheets.`],
        [/^⚠️\s*Guardado local OK, pero (\d+) cambios quedaron pendientes de sincronizar en la nube\.$/i, (_, f) => `⚠️ Guardado local OK, mas ${f} alterações ficaram pendentes de sincronizar na nuvem.`],
        [/^Subiendo (\d+) cambios pendientes a Google Sheets\.\.\.$/i, (_, n) => `A enviar ${n} alterações pendentes para o Google Sheets...`],
        [/^⚠️\s*No se pudo sincronizar con Google Sheets:\s*(.+)$/i, (_, e) => `⚠️ Não foi possível sincronizar com o Google Sheets: ${e}`],
        [/^⚠️\s*Error subiendo cambios locales:\s*(.+)$/i, (_, e) => `⚠️ Erro ao enviar alterações locais: ${e}`],
        [/^❌\s*No se pudo leer LDUS DUMMY STOCK:\s*(.+)$/i, (_, e) => `❌ Não foi possível ler LDUS DUMMY STOCK: ${e}`],
        [/^📷\s*Código capturado:\s*(.+)$/i, (_, c) => `📷 Código capturado: ${c}`],

        // --- Patrones dinámicos Fase 2 (Planograma 3D e Inspector 3D) ---
        [/^(\d+)°\s*•\s*Frontal\s*\(([^)]+)\)$/i, (_, deg, sub) => `${deg}° • Frontal (${sub.replace(/Cara A/i, 'Face A').replace(/Terminales & Mostrador/i, 'Equipamentos & Balcão').replace(/Lightbox & Mostrador/i, 'Lightbox & Balcão').replace(/Exposición Cabecera ECI/i, 'Exposição Cabeceira ECI')})`],
        [/^(\d+)°\s*•\s*Posterior\s*\(([^)]+)\)$/i, (_, deg, sub) => `${deg}° • Posterior (${sub.replace(/Cara B/i, 'Face B')})`],
        [/^(\d+)°\s*•\s*Posterior\s+Wall$/i, (_, deg) => `${deg}° • Posterior Wall`],
        [/^(\d+)°\s*•\s*Perfil\s+Pasillo\s+ECI$/i, (_, deg) => `${deg}° • Perfil Corredor ECI`],
        [/^(\d+)°\s*•\s*Trasera\s+Cabecera\s+ECI$/i, (_, deg) => `${deg}° • Traseira Cabeceira ECI`],
        [/^(\d+)°\s*•\s*Perspectiva\s+3D\s+Delantera$/i, (_, deg) => `${deg}° • Perspetiva 3D Dianteira`],
        [/^(\d+)°\s*•\s*Perspectiva\s+3D\s+Trasera$/i, (_, deg) => `${deg}° • Perspetiva 3D Traseira`],
        [/^(\d+)°\s*•\s*Perspectiva\s+3D\s+(.+)$/i, (_, deg, rest) => `${deg}° • Perspetiva 3D ${rest}`],
        [/^(\d+)\s+Bloques$/i, (_, n) => `${n} Blocos`],
        [/^(\d+)\s+Posiciones$/i, (_, n) => `${n} Posições`],
        [/^(\d+)\s+Caídas$/i, (_, n) => `${n} Níveis`],
        [/^Bloque\s+(\d+)\b(.*)$/i, (_, n, rest) => `Bloco ${n}${rest}`],
        [/^Caída\s+(\d+)\s*\(Superior\s*→\s*Medio\s*→\s*Inferior\)$/i, (_, n) => `Nível ${n} (Superior → Médio → Inferior)`],
        [/^Peldaño\s+(\d+)$/i, (_, n) => `Degrau ${n}`],
        [/^(.+?)\s*-\s*Clic para ver 3D interactivo$/i, (_, p) => `${p} - Clica para ver 3D interativo`],
        [/^(.+?)\s*-\s*Clic para ver 3D$/i, (_, p) => `${p} - Clica para ver 3D`],
        [/^¡IMEI sincronizado con Google Sheets(.*?)!$/i, (_, r) => `IMEI sincronizado com o Google Sheets${r}!`],
        [/^✅\s*IMEI\s+(.+?)\s+asignado con éxito a\s+(.+)$/i, (_, im, m) => `✅ IMEI ${im} atribuído com sucesso a ${m}`],
        [/^Iniciando reporte de incidencia para\s+(.+)$/i, (_, m) => `A iniciar relatório de incidência para ${m}`],
        [/^¡Planograma actualizado!\s*Modelo\s*'(.+?)'\s*asignado a\s*(.+)\.$/i, (_, m, s) => `Planograma atualizado! Modelo '${m}' atribuído a ${s}.`]
    ];

    const origTextNodeMap = new WeakMap();
    const origAttrMap = new WeakMap();
    let observer = null;
    let isApplying = false;
    let scheduled = false;

    function normKey(str) {
        return String(str || '').replace(/\s+/g, ' ').trim().toLowerCase();
    }

    function isAllCaps(str) {
        const letters = String(str || '').replace(/[^A-Za-zÁÉÍÓÚÜÑáéíóúüñ]/g, '');
        return letters.length >= 2 && letters === letters.toUpperCase() && letters !== letters.toLowerCase();
    }

    function translateText(rawStr) {
        if (typeof rawStr !== 'string' || !rawStr) return rawStr;
        const leadMatch = rawStr.match(/^(\s*)/);
        const trailMatch = rawStr.match(/(\s*)$/);
        const lead = leadMatch ? leadMatch[1] : '';
        const trail = trailMatch ? trailMatch[1] : '';
        const core = rawStr.trim();
        if (!core) return rawStr;

        const key = normKey(core);
        if (Object.prototype.hasOwnProperty.call(RAW_DICT_ES_PT, key)) {
            let out = RAW_DICT_ES_PT[key];
            if (isAllCaps(core)) out = out.toUpperCase();
            return lead + out + trail;
        }

        for (let i = 0; i < PATTERNS_ES_PT.length; i++) {
            const [re, fn] = PATTERNS_ES_PT[i];
            const m = core.match(re);
            if (m) {
                return lead + fn.apply(null, m) + trail;
            }
        }
        return rawStr;
    }

    function isExcludedElement(el) {
        if (!el || el.nodeType !== 1) return false;
        let cur = el;
        while (cur && cur.nodeType === 1) {
            const tag = cur.tagName;
            if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'NOSCRIPT' || tag === 'CODE' || tag === 'PRE' || tag === 'SVG') {
                return true;
            }
            if (cur.hasAttribute && cur.hasAttribute('data-no-i18n')) return true;
            if (cur.classList && cur.classList.contains('lang-switcher')) return true;
            if (!window.I18N_INCLUDE_PLANOGRAM) {
                if (cur.id === 'view-campana' || cur.id === 'modal-3d-device') return true;
            }
            cur = cur.parentNode;
        }
        return false;
    }

    function processTextNode(tn, toPt) {
        if (!tn || tn.nodeType !== 3) return;
        const parent = tn.parentNode;
        if (!parent || parent.nodeType !== 1) return;
        if (parent.tagName === 'TEXTAREA' || parent.tagName === 'INPUT') return;
        if (isExcludedElement(parent)) return;

        if (!origTextNodeMap.has(tn)) {
            origTextNodeMap.set(tn, tn.nodeValue);
        } else if (!isApplying) {
            // Si el código de la app actualizó el nodo en español dinámicamente, refrescar el original
            const stored = origTextNodeMap.get(tn);
            const expectedPt = translateText(stored);
            if (tn.nodeValue !== stored && tn.nodeValue !== expectedPt) {
                origTextNodeMap.set(tn, tn.nodeValue);
            }
        }

        const orig = origTextNodeMap.get(tn);
        const target = toPt ? translateText(orig) : orig;
        if (tn.nodeValue !== target) {
            tn.nodeValue = target;
        }
    }

    const ATTRS = ['placeholder', 'title', 'aria-label'];
    function processElementAttrs(el, toPt) {
        if (!el || el.nodeType !== 1 || isExcludedElement(el)) return;
        let rec = origAttrMap.get(el);
        if (!rec) {
            rec = {};
            origAttrMap.set(el, rec);
        }
        for (let i = 0; i < ATTRS.length; i++) {
            const attr = ATTRS[i];
            if (!el.hasAttribute(attr)) continue;
            const curVal = el.getAttribute(attr);
            if (!(attr in rec)) {
                rec[attr] = curVal;
            } else if (!isApplying) {
                const expectedPt = translateText(rec[attr]);
                if (curVal !== rec[attr] && curVal !== expectedPt) {
                    rec[attr] = curVal;
                }
            }
            const target = toPt ? translateText(rec[attr]) : rec[attr];
            if (curVal !== target) {
                el.setAttribute(attr, target);
            }
        }
    }

    function walkAndApply(root, toPt) {
        if (!root) return;
        if (root.nodeType === 3) {
            processTextNode(root, toPt);
            return;
        }
        if (root.nodeType !== 1) return;
        if (isExcludedElement(root)) return;

        processElementAttrs(root, toPt);
        const children = root.childNodes;
        for (let i = 0; i < children.length; i++) {
            walkAndApply(children[i], toPt);
        }
    }

    function getLang() {
        try {
            const saved = localStorage.getItem(STORAGE_KEY);
            if (saved === 'pt' || saved === 'es') return saved;
        } catch (e) {}
        if (typeof navigator !== 'undefined') {
            const navLang = (Array.isArray(navigator.languages) && navigator.languages[0]) || navigator.language || navigator.userLanguage || '';
            if (String(navLang).trim().toLowerCase().startsWith('pt')) return 'pt';
        }
        return 'es';
    }

    function isPt() {
        return getLang() === 'pt';
    }

    function syncSwitcherUI(lang) {
        if (typeof document === 'undefined') return;
        const btns = document.querySelectorAll('.lang-btn[data-lang]');
        for (let i = 0; i < btns.length; i++) {
            const b = btns[i];
            const active = b.getAttribute('data-lang') === lang;
            if (b.classList) b.classList.toggle('active', active);
            b.setAttribute('aria-pressed', active ? 'true' : 'false');
        }
    }

    function applyToDocument() {
        if (typeof document === 'undefined' || !document.body) return;
        const toPt = isPt();
        isApplying = true;
        try {
            document.documentElement.lang = toPt ? 'pt-PT' : 'es';
            walkAndApply(document.body, toPt);
            syncSwitcherUI(toPt ? 'pt' : 'es');
        } finally {
            isApplying = false;
        }
    }

    function setLang(lang) {
        const clean = lang === 'pt' ? 'pt' : 'es';
        try {
            localStorage.setItem(STORAGE_KEY, clean);
        } catch (e) {}
        applyToDocument();
        try {
            window.dispatchEvent(new CustomEvent('xiaomi:langchange', { detail: { lang: clean } }));
        } catch (e) {}
    }

    function getOriginalText(el) {
        if (!el) return '';
        if (el.nodeType === 3) {
            return origTextNodeMap.has(el) ? origTextNodeMap.get(el) : (el.nodeValue || '');
        }
        let out = '';
        let hasTextNodes = false;
        const walk = (node) => {
            if (!node) return;
            if (node.nodeType === 3) {
                hasTextNodes = true;
                out += origTextNodeMap.has(node) ? origTextNodeMap.get(node) : (node.nodeValue || '');
                return;
            }
            const ch = node.childNodes;
            if (ch) {
                for (let i = 0; i < ch.length; i++) walk(ch[i]);
            }
        };
        walk(el);
        return hasTextNodes ? out : (el.textContent || '');
    }

    function startObserver() {
        if (observer || typeof MutationObserver === 'undefined' || typeof document === 'undefined' || !document.body) return;
        observer = new MutationObserver(() => {
            if (isApplying || !isPt()) return;
            if (scheduled) return;
            scheduled = true;
            const run = () => {
                scheduled = false;
                if (isPt()) applyToDocument();
            };
            if (typeof queueMicrotask === 'function') queueMicrotask(run);
            else Promise.resolve().then(run);
        });
        observer.observe(document.body, { childList: true, subtree: true, characterData: true });
    }

    function init() {
        syncSwitcherUI(getLang());
        startObserver();
        if (isPt()) applyToDocument();
    }

    if (typeof document !== 'undefined') {
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', init);
        } else {
            init();
        }
    }

    window.I18N = {
        getLang,
        setLang,
        isPt,
        translateText,
        applyToDocument,
        getOriginalText,
        DICT_ES_PT: RAW_DICT_ES_PT
    };

    window.t = function(esText) {
        return isPt() ? translateText(esText) : esText;
    };
})();
