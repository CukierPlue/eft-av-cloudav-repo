// Genera el Informe Técnico EFT CCY0010 - Amanda Valenzuela (AV)
const fs = require('fs');
const path = require('path');
const {
  Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType, Table, TableRow, TableCell,
  WidthType, ShadingType, ImageRun, PageBreak, LevelFormat, Footer, PageNumber, BorderStyle,
  TableOfContents, Header
} = require('docx');

const ROOT = path.resolve(__dirname, '..');
const EV = path.join(ROOT, 'evidencias');
const datos = fs.existsSync(path.join(EV, 'datos.json')) ? JSON.parse(fs.readFileSync(path.join(EV, 'datos.json'))) : {};
const manifest = fs.existsSync(path.join(EV, 'manifest.json')) ? JSON.parse(fs.readFileSync(path.join(EV, 'manifest.json'))) : [];
const D = (k, def) => datos[k] || def;

const FONT = 'Calibri';
const W = 9360; // ancho útil carta con márgenes de 1"
const ACCENT = '232F3E';
const ORANGE = 'E07A10';

const p = (text, opts = {}) => new Paragraph({ spacing: { after: 120, line: 276 }, alignment: opts.align || AlignmentType.JUSTIFIED, ...opts.para,
  children: (Array.isArray(text) ? text : [text]).map(t => typeof t === 'string' ? new TextRun({ text: t }) : t) });
const b = (t) => new TextRun({ text: t, bold: true });
const i = (t) => new TextRun({ text: t, italics: true });
const code = (t) => new TextRun({ text: t, font: 'Consolas', size: 20 });
const h1 = (t) => new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun(t)] });
const h2 = (t) => new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun(t)] });
const bullet = (parts, level = 0) => new Paragraph({ numbering: { reference: 'bul', level }, spacing: { after: 60, line: 276 },
  children: (Array.isArray(parts) ? parts : [parts]).map(t => typeof t === 'string' ? new TextRun(t) : t) });
const ie = (t) => new TextRun({ text: `  [${t}]`, bold: true, color: ORANGE });

const border = { style: BorderStyle.SINGLE, size: 4, color: 'C8D0DA' };
const borders = { top: border, bottom: border, left: border, right: border };
function table(widths, rows, headerFill = ACCENT) {
  const total = widths.reduce((a, c) => a + c, 0);
  return new Table({
    width: { size: total, type: WidthType.DXA }, columnWidths: widths,
    rows: rows.map((r, ri) => new TableRow({ tableHeader: ri === 0, children: r.map((c, ci) => new TableCell({
      borders, width: { size: widths[ci], type: WidthType.DXA },
      shading: ri === 0 ? { fill: headerFill, type: ShadingType.CLEAR, color: 'auto' } : (ri % 2 === 0 ? { fill: 'F4F6F9', type: ShadingType.CLEAR, color: 'auto' } : undefined),
      margins: { top: 60, bottom: 60, left: 100, right: 100 },
      children: [new Paragraph({ children: [new TextRun({ text: String(c), bold: ri === 0, color: ri === 0 ? 'FFFFFF' : undefined, size: 19 })] })]
    })) }))
  });
}
function img(file, widthPx, caption) {
  const buf = fs.readFileSync(file);
  let w, h;
  if (file.endsWith('.png')) { w = buf.readUInt32BE(16); h = buf.readUInt32BE(20); }
  else { // jpeg: buscar SOF
    let o = 2; while (o < buf.length) { const m = buf[o + 1]; const len = buf.readUInt16BE(o + 2); if (m >= 0xC0 && m <= 0xC3) { h = buf.readUInt16BE(o + 5); w = buf.readUInt16BE(o + 7); break; } o += 2 + len; }
  }
  const tw = widthPx, th = Math.round(h * tw / w);
  return [
    new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 120, after: 40 }, keepNext: true,
      children: [new ImageRun({ type: file.endsWith('.png') ? 'png' : 'jpg', data: buf, transformation: { width: tw, height: th },
        altText: { title: caption, description: caption, name: path.basename(file) } })] }),
    new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 200 }, children: [new TextRun({ text: caption, italics: true, size: 18, color: '5B6876' })] })
  ];
}

let fig = 0;
const figCap = (t) => `Figura ${++fig}. ${t}`;

// ---------------------------------------------------------------- Contenido
const children = [];

// Portada
children.push(
  new Paragraph({ spacing: { before: 1800 }, alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'Evaluación Final Transversal', size: 28, color: '5B6876' })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 120 }, children: [new TextRun({ text: 'Informe Técnico', size: 56, bold: true, color: ACCENT })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 600 }, children: [new TextRun({ text: 'Sitio web sobre arquitectura de 3 capas en AWS Academy', size: 30, color: ORANGE })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'Asignatura: Soluciones Cloud (CCY0010)', size: 24 })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'Estudiante: Amanda Valenzuela', size: 24, bold: true })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'Iniciales de nomenclatura: AV', size: 24 })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'Docente: ______________________', size: 24 })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: `Fecha: ${D('fecha', 'diciembre de 2026')}`, size: 24 })] }),
  new Paragraph({ children: [new PageBreak()] }),
);

children.push(new Paragraph({ children: [new TextRun({ text: 'Índice', bold: true, size: 32, font: FONT, color: ACCENT })], spacing: { after: 200 } }),
  ...['1. Introducción y objetivo','2. Diagrama de arquitectura','3. Análisis de conceptos (tipo de nube, IaaS/PaaS, pago por uso)','4. Implementación y documentación técnica','5. Persistencia, respaldo y recuperación ante desastres','6. Propuesta de optimización: CDN y caching','7. Conclusiones','8. Repositorio y referencias'].map(t => new Paragraph({ spacing: { after: 140 }, children: [new TextRun({ text: t, size: 24 })] })),
  new Paragraph({ children: [new PageBreak()] }));

// 1. Introducción
children.push(h1('1. Introducción y objetivo'),
  p('Este informe documenta el diseño e implementación de CloudAV, un sitio web desplegado en el Sandbox de AWS Academy (Learner Lab) sobre una arquitectura de tres capas: una capa de presentación con un Application Load Balancer, una capa de aplicación con instancias EC2 administradas por un Auto Scaling Group en dos Zonas de Disponibilidad, y una capa de datos con Amazon RDS MySQL en modalidad Multi-AZ dentro de subredes privadas. Los recursos estáticos (hoja de estilos, logo y diagrama) se sirven desde un bucket de Amazon S3.'),
  p('El diseño se alinea con los pilares del AWS Well-Architected Framework: confiabilidad (redundancia en dos AZs, Multi-AZ, health checks), seguridad (segmentación de red y Security Groups con menor privilegio), eficiencia de rendimiento (balanceo y escalamiento automático), optimización de costos (pago por uso, instancias de bajo costo) y excelencia operacional (infraestructura como código con AWS CloudFormation).'),
  p(['La infraestructura completa se declaró en una plantilla de CloudFormation (', code('infra/template.yaml'), ') incluida en el repositorio del proyecto, lo que permite recrear el entorno de forma idéntica en cada nueva sesión del laboratorio.']),
  h2('1.1 Resumen de recursos y nomenclatura'),
  p(['Todos los recursos incluyen las iniciales ', b('AV'), ' (Amanda Valenzuela) en su Name Tag, según la nomenclatura obligatoria.', ie('IE15')]),
  table([2300, 3500, 3560], [
    ['Servicio', 'Recurso (Name Tag)', 'Configuración principal'],
    ['VPC', 'VPC-AV', '10.0.0.0/16, DNS hostnames habilitado'],
    ['Subredes públicas', 'Subnet-Publica-A-AV / B-AV', '10.0.1.0/24 (AZ A), 10.0.2.0/24 (AZ B)'],
    ['Subredes privadas', 'Subnet-Privada-A-AV / B-AV', '10.0.11.0/24 (AZ A), 10.0.12.0/24 (AZ B)'],
    ['Internet Gateway', 'IGW-AV', 'Adjunto a VPC-AV'],
    ['Tablas de ruteo', 'RT-Publica-AV / RT-Privada-AV', 'Pública: 0.0.0.0/0 → IGW. Privada: solo ruta local'],
    ['Security Groups', 'SG-ALB-AV, SG-Web-AV, SG-RDS-AV', 'Reglas encadenadas por grupo de origen'],
    ['Application Load Balancer', 'ALB-AV', 'Internet-facing, HTTP 80, 2 subredes públicas'],
    ['Target Group', 'TG-AV', 'HTTP 80, health check /health.php'],
    ['Launch Template', 'LT-AV', 'Amazon Linux 2023, t3.micro, IMDSv2, LabInstanceProfile'],
    ['Auto Scaling Group', 'ASG-AV', 'Mín 2, deseado 2, máx 4, target tracking CPU 50 %'],
    ['Instancias EC2', 'EC2-Web-AV', 'Apache + PHP, una por AZ'],
    ['RDS', 'RDS-AV (rds-av)', 'MySQL, db.t3.micro, Multi-AZ, cifrado, backups 7 días'],
    ['DB Subnet Group', 'DBSubnetGroup-AV', 'Subredes privadas A y B'],
    ['S3', 'S3-AV (s3-av-static-<cuenta>)', 'Versionado, SSE-S3, lectura pública solo de /static'],
  ]),
);

// 2. Diagrama
children.push(new Paragraph({ children: [new PageBreak()] }), h1('2. Diagrama de arquitectura'),
  p(['El diagrama muestra la región, la VPC, las dos Zonas de Disponibilidad, las subredes públicas y privadas, y los servicios desplegados en cada capa, junto con el flujo de tráfico.', ie('IE12')]),
  ...img(path.join(ROOT, 'docs', 'arquitectura.png'), 620, figCap('Diagrama de arquitectura de 3 capas del proyecto CloudAV (elaboración propia).')),
  h2('2.1 Flujo de tráfico'),
  bullet([b('1. Entrada: '), 'el usuario accede por HTTP al nombre DNS del ALB-AV. El tráfico entra a la VPC por el IGW-AV.']),
  bullet([b('2. Balanceo: '), 'el ALB, desplegado en ambas subredes públicas, reparte las solicitudes (round robin, cross-zone) entre las instancias registradas como sanas en TG-AV.']),
  bullet([b('3. Aplicación: '), 'cada instancia EC2-Web-AV ejecuta Apache + PHP. Solo acepta HTTP desde SG-ALB-AV, por lo que no puede ser accedida directamente desde Internet por el puerto 80.']),
  bullet([b('4. Datos: '), 'la aplicación consulta y escribe en RDS-AV por el puerto 3306 usando el endpoint DNS. RDS está en subredes privadas sin ruta a Internet y solo acepta conexiones desde SG-Web-AV.']),
  bullet([b('5. Estáticos: '), 'el navegador descarga CSS, logo y diagrama directamente desde S3 por HTTPS, lo que descarga trabajo de las instancias.']),
  h2('2.2 Justificación de la segmentación de red'),
  p('Las subredes públicas alojan solo los componentes que deben recibir tráfico desde Internet (ALB e instancias web). Las subredes privadas alojan la base de datos y su tabla de ruteo contiene únicamente la ruta local 10.0.0.0/16: no existe camino desde ni hacia Internet, por lo que aunque un Security Group se configurara mal la base de datos seguiría inalcanzable desde el exterior. No se usó NAT Gateway porque la capa de datos no necesita salida a Internet (RDS es un servicio administrado y AWS aplica los parches), lo que además evita su costo por hora.'),
);

// 3. Análisis de conceptos
children.push(new Paragraph({ children: [new PageBreak()] }), h1('3. Análisis de conceptos'),
  h2('3.1 Computación en la nube y tipo de nube elegido'),
  p(['La computación en la nube es la entrega bajo demanda de recursos de TI (cómputo, almacenamiento, bases de datos, red) a través de Internet, con pago por uso. Según el NIST, sus características esenciales son autoservicio bajo demanda, acceso amplio por red, agrupación de recursos, elasticidad rápida y servicio medido.', ie('IE1')]),
  p(['Para este proyecto se eligió una ', b('nube pública (AWS)'), '. Frente a una nube privada, evita la inversión inicial en hardware y centros de datos (CAPEX), entrega infraestructura global con varias Zonas de Disponibilidad por región y permite escalar en minutos. Una nube híbrida solo se justificaría si existieran sistemas locales que integrar o datos que por regulación deban quedarse en instalaciones propias, lo que no aplica a un sitio web nuevo. La desventaja principal de la nube pública, la menor control sobre el hardware físico y la dependencia del proveedor, se mitiga con el modelo de responsabilidad compartida y con infraestructura como código, que facilita portar el diseño.', ie('IE2')]),
  h2('3.2 Modelo de servicio elegido (IaaS + PaaS)'),
  p(['La solución combina dos modelos de servicio de forma deliberada:', ie('IE1, IE2, IE3')]),
  table([1700, 2900, 4760], [
    ['Modelo', 'Servicios', 'Justificación'],
    ['IaaS', 'VPC, EC2, ALB, Auto Scaling, EBS', 'Se necesita control sobre el sistema operativo, el servidor web (Apache + PHP) y la red. La estudiante administra SO, aplicación y Security Groups; AWS administra el hardware y la virtualización.'],
    ['PaaS', 'Amazon RDS MySQL', 'La base de datos se consume como servicio administrado: AWS se encarga de la instalación, parches, backups automáticos, replicación síncrona Multi-AZ y failover. Esto reduce la carga operativa y el riesgo de errores en la capa más crítica.'],
    ['Almacenamiento como servicio', 'Amazon S3', 'Almacenamiento de objetos completamente administrado, con durabilidad de 11 nueves y sin servidores que mantener.'],
  ]),
  p(''),
  p('Se descartó un enfoque 100 % PaaS (por ejemplo, Elastic Beanstalk) y uno serverless (Lambda) porque la evaluación exige demostrar el dominio de redes, instancias, balanceo y escalamiento, y porque IaaS permite justificar cada decisión de red y seguridad. A su vez, se descartó instalar MySQL en una EC2 propia porque implicaría administrar respaldos, replicación y alta disponibilidad manualmente.'),
  p(['En el ', b('modelo de responsabilidad compartida'), ', AWS es responsable de la seguridad DE la nube (instalaciones, hardware, red física, hipervisor y, en RDS, también el motor de base de datos). La estudiante es responsable de la seguridad EN la nube: configuración de Security Groups, sistema operativo de las EC2, código de la aplicación, credenciales y cifrado de datos.']),
  h2('3.3 Análisis del modelo de precios (pago por uso)'),
  p(['AWS cobra por consumo efectivo, sin contratos ni pagos iniciales. En esta arquitectura el modelo de pago por uso se traduce en los siguientes beneficios:', ie('IE3')]),
  bullet([b('Sin inversión inicial: '), 'no se compra hardware. El gasto pasa de CAPEX a OPEX y el proyecto puede empezar a funcionar el mismo día.']),
  bullet([b('Capacidad ajustada a la demanda: '), 'el ASG mantiene solo 2 instancias t3.micro en condiciones normales y escala a 4 solo cuando la CPU supera el 50 %. Al bajar la carga, las instancias adicionales se terminan y dejan de cobrarse.']),
  bullet([b('Cobro por segundo en EC2 Linux: '), 'las instancias que el ASG crea por un pico se pagan solo por el tiempo real de uso.']),
  bullet([b('Estáticos en S3: '), 'se paga por GB almacenado y por solicitudes, lo que para algunos MB es prácticamente cero, y libera CPU de las EC2.']),
  bullet([b('Sin NAT Gateway: '), 'la capa de datos no necesita salida a Internet, lo que evita un costo fijo por hora y por GB procesado.']),
  p('Costo mensual estimado (us-east-1, precios bajo demanda de referencia, 730 horas):'),
  table([4200, 2400, 2760], [
    ['Componente', 'Cálculo aproximado', 'USD/mes'],
    ['RDS db.t3.micro Multi-AZ + 20 GB gp2', '~0,034 USD/h × 730 + 20 GB × 0,23', '≈ 29,4'],
    ['2 × EC2 t3.micro (mínimo del ASG)', '2 × 0,0104 USD/h × 730', '≈ 15,2'],
    ['Application Load Balancer', '0,0225 USD/h × 730 + LCU', '≈ 18 a 22'],
    ['2 volúmenes EBS gp3 8 GB', '16 GB × 0,08', '≈ 1,3'],
    ['S3 (MB de estáticos) + backups RDS', 'Almacenamiento mínimo', '< 1'],
    ['Total estimado', '', '≈ 65 a 70'],
  ]),
  p(''),
  p(['Los servicios de ', b('mayor impacto económico'), ' son RDS Multi-AZ (se cobra la instancia primaria y la standby) y el ALB (costo fijo por hora más LCU). Como estrategias de ahorro en un entorno productivo se proponen: Instancias Reservadas o Savings Plans de 1 año para la carga base (ahorro de hasta ~40 % en EC2 y RDS), Spot Instances para la capacidad extra del ASG, reducción del mínimo del ASG fuera de horario mediante acciones programadas, y monitoreo con AWS Budgets y Cost Explorer. En el Learner Lab el uso se descuenta del crédito asignado, por lo que detener el laboratorio cuando no se usa también es parte de la optimización.']),
);

// 4. Implementación
children.push(new Paragraph({ children: [new PageBreak()] }), h1('4. Implementación y documentación técnica'),
  p(['La implementación se realizó en la región us-east-1 del Learner Lab mediante AWS CloudFormation (stack ', b('EFT-AV'), '), ejecutando el script ', code('deploy.sh'), ' desde AWS CloudShell. A continuación se describe cada servicio y se adjuntan las capturas que evidencian su configuración y el cumplimiento de la nomenclatura.', ie('IE12, IE15')]),
);

const secciones = [
  ['4.1 Red: VPC, subredes, tablas de ruteo e Internet Gateway', 'IE5', 'red',
    ['VPC-AV con bloque 10.0.0.0/16 y resolución DNS habilitada.',
     'Cuatro subredes repartidas en dos Zonas de Disponibilidad: dos públicas (capa web) con asignación automática de IP pública y dos privadas (capa de datos).',
     'RT-Publica-AV asociada a ambas subredes públicas, con ruta 0.0.0.0/0 hacia IGW-AV. RT-Privada-AV asociada a ambas subredes privadas, solo con la ruta local.']],
  ['4.2 Seguridad: Security Groups con menor privilegio', 'IE4', 'sg',
    ['SG-ALB-AV: entrada HTTP 80 desde 0.0.0.0/0 (es el único punto de entrada público).',
     'SG-Web-AV: entrada HTTP 80 solo desde SG-ALB-AV (referencia por grupo, no por IP) y SSH 22 solo desde la IP pública de la administradora (/32).',
     'SG-RDS-AV: entrada MySQL 3306 solo desde SG-Web-AV. No hay ninguna regla abierta a Internet.',
     'Complementos: IMDSv2 obligatorio en las instancias, RDS no accesible públicamente, bucket que rechaza solicitudes sin HTTPS y cifrado en reposo en RDS y S3.']],
  ['4.3 Cómputo: Launch Template e instancias EC2', 'IE7', 'ec2',
    ['LT-AV: AMI Amazon Linux 2023 obtenida de un parámetro público de SSM (siempre la más reciente), t3.micro, par de claves vockey, perfil LabInstanceProfile y SG-Web-AV.',
     'El User Data instala Apache y PHP, genera la configuración de conexión a RDS y despliega la aplicación (index.php y health.php).',
     'Las instancias EC2-Web-AV quedan en las subredes públicas A y B, una por Zona de Disponibilidad.']],
  ['4.4 Escalabilidad y alta disponibilidad: ALB, Target Group y ASG', 'IE8', 'alb',
    ['ALB-AV internet-facing en ambas subredes públicas, con balanceo entre zonas (cross-zone) habilitado.',
     'TG-AV con health check HTTP sobre /health.php cada 15 s (2 respuestas correctas para sano, 3 fallidas para no sano). El health check no depende de la base de datos para no retirar instancias sanas ante una falla de la capa de datos.',
     'ASG-AV con mínimo 2, deseado 2 y máximo 4 instancias, tipo de health check ELB (reemplaza instancias que el ALB detecta como no sanas) y política de target tracking que mantiene la CPU promedio en 50 %.']],
  ['4.5 Base de datos: RDS MySQL Multi-AZ', 'IE11', 'rds',
    ['RDS-AV (identificador rds-av), motor MySQL 8.4.11, clase db.t3.micro, 20 GB gp2, almacenamiento cifrado con la clave administrada aws/rds.',
     'Multi-AZ habilitado: instancia primaria en us-east-1a y standby con replicación síncrona en us-east-1b, con failover automático.',
     'DBSubnetGroup-AV con las dos subredes privadas, sin acceso público y protegido por SG-RDS-AV.',
     'La conectividad con la capa de cómputo se evidencia en el propio sitio, que muestra el estado "Conectado" y los registros del libro de visitas guardados en RDS.']],
  ['4.6 Almacenamiento: bucket S3 para recursos estáticos', 'IE9', 's3',
    ['Bucket s3-av-static-<cuenta> con Name Tag S3-AV, versionado habilitado y cifrado SSE-S3.',
     'Bloqueo de ACL públicas activo y propiedad de objetos "Bucket owner enforced". La política del bucket permite solo s3:GetObject sobre el prefijo static/ (no se permite listar, escribir ni borrar) y niega todo acceso sin HTTPS.',
     'Contiene styles.css, logo.svg y arquitectura.svg, consumidos por el sitio.',
     'Regla de ciclo de vida que elimina versiones antiguas a los 30 días para controlar costos.']],
  ['4.7 Sitio web funcionando a través del ALB', 'IE12', 'sitio',
    [`URL del sitio (DNS del ALB): ${D('albUrl', 'http://ALB-AV-xxxxxxxx.us-east-1.elb.amazonaws.com')}`,
     'Al recargar la página, la tarjeta "Capa web" muestra distintos ID de instancia y Zonas de Disponibilidad (i-02c4a2662bfc4af7e en us-east-1b, i-00aca87c9662807e7 en us-east-1a), lo que demuestra que el ALB distribuye el tráfico entre las dos AZs.',
     'El formulario "Libro de visitas" escribe en RDS y la tabla muestra qué instancia y qué AZ atendió cada registro.']],
  ['4.8 Infraestructura como código: stack de CloudFormation', 'IE12, IE15', 'cfn',
    ['El stack EFT-AV crea y relaciona todos los recursos anteriores. Las salidas del stack entregan la URL del sitio, el endpoint de RDS y el nombre del bucket.']],
];
for (const [titulo, ies, clave, items] of secciones) {
  children.push(h2(titulo), p([`Configuración implementada:`, ie(ies)]));
  items.forEach(t => children.push(bullet(t)));
  const caps = manifest.filter(m => m.seccion === clave);
  if (caps.length === 0) children.push(p([i('(Captura pendiente)')]));
  for (const c of caps) children.push(...img(path.join(EV, c.file), 600, figCap(c.caption)));
}

// 5. Respaldo y continuidad
children.push(new Paragraph({ children: [new PageBreak()] }), h1('5. Persistencia, respaldo y recuperación ante desastres'),
  p(['La persistencia de los datos se garantiza separando el estado de la capa de cómputo: las instancias EC2 son desechables (el ASG puede terminarlas y recrearlas en cualquier momento) y todo dato del negocio vive en RDS. Los recursos estáticos viven en S3. Ninguna información importante depende del disco de una instancia.', ie('IE10')]),
  table([2200, 3600, 1700, 1860], [
    ['Componente', 'Estrategia', 'RPO', 'RTO'],
    ['RDS (falla de AZ o de la instancia)', 'Multi-AZ: replicación síncrona a standby y failover automático; el endpoint DNS no cambia', '0 (sin pérdida)', '1 a 2 min'],
    ['RDS (borrado o corrupción lógica)', 'Backups automáticos diarios (ventana 06:00-07:00 UTC) + logs de transacciones, retención 7 días, restauración a un punto en el tiempo (PITR)', '≈ 5 min', '15 a 30 min'],
    ['RDS (eliminación del stack)', 'DeletionPolicy: Snapshot crea un snapshot final antes de borrar la instancia', 'Último snapshot', '15 a 30 min'],
    ['Capa web (falla de instancia o AZ)', 'Health checks del ALB + ASG reemplazan instancias no sanas; capacidad en 2 AZs', 'No aplica (sin estado)', '3 a 5 min'],
    ['S3 (borrado o sobrescritura)', 'Versionado del bucket; durabilidad 99,999999999 %; versiones antiguas 30 días', '0', 'Minutos'],
    ['Toda la infraestructura', 'Plantilla CloudFormation en el repositorio: el entorno se recrea con un comando', 'No aplica', '≈ 25 min'],
  ]),
  p(''),
  p(['Como mejora para un entorno productivo se propone AWS Backup con un plan centralizado (copias diarias de RDS con retención de 35 días y copias semanales a otra región), snapshots manuales antes de cada cambio relevante, réplica entre regiones del bucket S3 (Cross-Region Replication) y pruebas periódicas de restauración para validar el RTO.']),
);

// 6. CDN
children.push(h1('6. Propuesta de optimización: CDN y caching'),
  p(['Aunque Amazon CloudFront no se implementó en el Sandbox, su incorporación es la principal mejora para reducir la latencia global. Hoy todos los usuarios, estén en Santiago, Madrid o Tokio, viajan hasta us-east-1 para cada solicitud. CloudFront es una red de entrega de contenido (CDN) con cientos de Edge Locations en el mundo que guardan en caché el contenido cerca del usuario.', ie('IE6')]),
  h2('6.1 Integración técnica propuesta'),
  bullet([b('Distribución CloudFront única '), 'con dos orígenes: (1) ALB-AV para el contenido dinámico y (2) el bucket S3-AV para los estáticos.']),
  bullet([b('Comportamientos (cache behaviors): '), code('/static/*'), ' apunta a S3 con la política administrada CachingOptimized (TTL de hasta 1 año, compresión Gzip/Brotli). El comportamiento por defecto (', code('*'), ') apunta al ALB con CachingDisabled o TTL corto, reenviando cookies y query strings solo cuando la aplicación los necesita. Así el formulario POST siempre llega al origen.']),
  bullet([b('Origin Access Control (OAC): '), 'el bucket deja de ser público y solo CloudFront puede leerlo, lo que mejora la seguridad respecto de la política pública actual.']),
  bullet([b('Protección del ALB: '), 'el SG-ALB-AV se restringe a la prefix list administrada de CloudFront (com.amazonaws.global.cloudfront.origin-facing) y se agrega un encabezado secreto verificado por el listener, para que nadie evite la CDN.']),
  bullet([b('HTTPS en el borde: '), 'certificado gratuito de AWS Certificate Manager y redirección HTTP→HTTPS; opcionalmente AWS WAF y AWS Shield Standard (incluido) contra ataques DDoS.']),
  h2('6.2 Flujo de tráfico desde el borde'),
  p('1) El DNS (Route 53) resuelve el dominio a la Edge Location más cercana al usuario. 2) Si el objeto está en caché (cache hit), se responde desde el borde en pocos milisegundos sin tocar la región. 3) Si no está (cache miss), la Edge Location consulta a una Regional Edge Cache y, si tampoco está, al origen (S3 o ALB) por la red troncal de AWS, guarda la respuesta según el TTL y la entrega. 4) Al actualizar estáticos se usan nombres versionados (styles.v2.css) o invalidaciones.'),
  h2('6.3 Estrategias de caching complementarias'),
  bullet([b('Cache-Control en origen: '), 'encabezados max-age largos para estáticos versionados y no-store para respuestas personalizadas.']),
  bullet([b('Caché de base de datos: '), 'Amazon ElastiCache (Redis) delante de RDS para consultas frecuentes como el listado de visitas, lo que reduce la latencia de lectura y la carga de la instancia db.t3.micro.']),
  bullet([b('Réplicas de lectura de RDS '), 'si las lecturas crecen, separando lecturas de escrituras.']),
  p('Beneficio esperado: menor latencia para usuarios lejanos (de cientos de milisegundos a decenas en contenido cacheado), menos solicitudes que llegan al ALB y a las EC2 (con lo que el ASG necesita escalar menos), menor costo de transferencia de datos (la salida desde CloudFront es más barata que desde EC2/ALB) y mayor resiliencia ante picos.'),
);

// 7. Conclusiones
children.push(h1('7. Conclusiones'),
  p('Se implementó un sitio web funcional sobre una arquitectura de tres capas en AWS que cumple los requisitos de la evaluación: red segmentada en dos Zonas de Disponibilidad, balanceo y escalamiento automático, base de datos Multi-AZ en subredes privadas, almacenamiento de estáticos en S3 y Security Groups con menor privilegio, con todos los recursos identificados con las iniciales AV. La combinación IaaS + PaaS equilibra control y carga operativa, y el modelo de pago por uso permite que la solución cueste solo lo que consume. Como siguientes pasos se proponen CloudFront con OAC, HTTPS, ElastiCache y un plan de AWS Backup.'),
  h1('8. Repositorio y referencias'),
  p([`Repositorio del sistema: ${D('repoUrl', '[enlace al repositorio GitHub]')}`]),
  bullet('Amazon Web Services. AWS Well-Architected Framework. https://docs.aws.amazon.com/wellarchitected/'),
  bullet('Amazon Web Services. Amazon RDS Multi-AZ deployments. https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/Concepts.MultiAZ.html'),
  bullet('Amazon Web Services. Elastic Load Balancing: Application Load Balancers. https://docs.aws.amazon.com/elasticloadbalancing/latest/application/'),
  bullet('Amazon Web Services. Amazon CloudFront Developer Guide. https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/'),
  bullet('Mell, P. y Grance, T. (2011). The NIST Definition of Cloud Computing (SP 800-145). NIST.'),
);

const doc = new Document({
  creator: 'Amanda Valenzuela', title: 'Informe Técnico EFT CCY0010 - Amanda Valenzuela',
  features: { updateFields: true },
  styles: {
    default: { document: { run: { font: FONT, size: 22 } } },
    paragraphStyles: [
      { id: 'Heading1', name: 'Heading 1', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { font: FONT, size: 32, bold: true, color: ACCENT }, paragraph: { spacing: { before: 320, after: 160 }, keepNext: true, outlineLevel: 0 } },
      { id: 'Heading2', name: 'Heading 2', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { font: FONT, size: 26, bold: true, color: ORANGE }, paragraph: { spacing: { before: 240, after: 120 }, keepNext: true, outlineLevel: 1 } },
    ]
  },
  numbering: { config: [{ reference: 'bul', levels: [{ level: 0, format: LevelFormat.BULLET, text: '•', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 540, hanging: 270 } } } }] }] },
  sections: [{
    properties: { page: { size: { width: 12240, height: 15840 }, margin: { top: 1440, bottom: 1440, left: 1440, right: 1440 } } },
    headers: { default: new Header({ children: [new Paragraph({ alignment: AlignmentType.RIGHT, children: [new TextRun({ text: 'EFT CCY0010 · Soluciones Cloud · Amanda Valenzuela (AV)', size: 16, color: '8A96A3' })] })] }) },
    footers: { default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ children: [PageNumber.CURRENT], size: 18, color: '8A96A3' })] })] }) },
    children
  }]
});
const out = process.argv[2] || path.join(ROOT, 'Informe_Tecnico_EFT_CCY0010_Amanda_Valenzuela.docx');
Packer.toBuffer(doc).then(buf => { fs.writeFileSync(out, buf); console.log('OK', out); });
