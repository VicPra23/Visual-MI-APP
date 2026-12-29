(function() {
    'use strict';

    const STORAGE_KEY = 'xiaomi_app_lang';
    if (typeof window.I18N_INCLUDE_PLANOGRAM === 'undefined') {
        window.I18N_INCLUDE_PLANOGRAM = false;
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
        'tu sesión ha caducado. por favor, vuelve a iniciar sesión.': 'A tua sessão expirou. Por favor, inicia sessão novamente.'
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
        [/^(\d+)\s+tiendas$/i, (_, n) => `${n} lojas`],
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
        [/^📷\s*Código capturado:\s*(.+)$/i, (_, c) => `📷 Código capturado: ${c}`]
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
