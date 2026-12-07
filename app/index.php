<?php
// Sitio web 3 capas - EFT CCY0010 Soluciones Cloud - Amanda Valenzuela (AV)
// Capa web: EC2 en Auto Scaling Group detrás de un ALB
// Capa de datos: Amazon RDS MySQL Multi-AZ en subredes privadas
// Recursos estáticos: Amazon S3
require __DIR__ . '/config.php';

function imds($path) {
    $ctxTok = stream_context_create(['http' => [
        'method' => 'PUT',
        'header' => "X-aws-ec2-metadata-token-ttl-seconds: 60\r\n",
        'timeout' => 1]]);
    $token = @file_get_contents('http://169.254.169.254/latest/api/token', false, $ctxTok);
    if ($token === false) { return 'n/d'; }
    $ctx = stream_context_create(['http' => [
        'header' => "X-aws-ec2-metadata-token: " . $token . "\r\n",
        'timeout' => 1]]);
    $v = @file_get_contents('http://169.254.169.254/latest/meta-data/' . $path, false, $ctx);
    return $v === false ? 'n/d' : $v;
}

$instancia = imds('instance-id');
$az        = imds('placement/availability-zone');
$ipPriv    = imds('local-ipv4');

$dbOk = false; $dbError = ''; $visitas = []; $total = 0; $dbVersion = '';
try {
    $pdo = new PDO('mysql:host=' . DB_HOST . ';dbname=' . DB_NAME . ';charset=utf8mb4',
        DB_USER, DB_PASS, [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_TIMEOUT => 3]);
    $pdo->exec('CREATE TABLE IF NOT EXISTS visitas (
        id INT AUTO_INCREMENT PRIMARY KEY,
        nombre VARCHAR(80) NOT NULL,
        mensaje VARCHAR(255) NOT NULL,
        instancia VARCHAR(32) NOT NULL,
        zona VARCHAR(32) NOT NULL,
        creado TIMESTAMP DEFAULT CURRENT_TIMESTAMP)');
    if ($_SERVER['REQUEST_METHOD'] === 'POST') {
        $nombre  = trim(substr($_POST['nombre'] ?? '', 0, 80));
        $mensaje = trim(substr($_POST['mensaje'] ?? '', 0, 255));
        if ($nombre !== '' && $mensaje !== '') {
            $st = $pdo->prepare('INSERT INTO visitas (nombre, mensaje, instancia, zona) VALUES (?,?,?,?)');
            $st->execute([$nombre, $mensaje, $instancia, $az]);
        }
        header('Location: /');
        exit;
    }
    $visitas   = $pdo->query('SELECT nombre, mensaje, instancia, zona, creado FROM visitas ORDER BY id DESC LIMIT 10')->fetchAll(PDO::FETCH_ASSOC);
    $total     = (int)$pdo->query('SELECT COUNT(*) FROM visitas')->fetchColumn();
    $dbVersion = $pdo->query('SELECT VERSION()')->fetchColumn();
    $dbOk = true;
} catch (Exception $e) {
    $dbError = $e->getMessage();
}
function h($s) { return htmlspecialchars((string)$s, ENT_QUOTES, 'UTF-8'); }
?>
<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>CloudAV · Arquitectura 3 capas en AWS</title>
<link rel="stylesheet" href="<?= h(STATIC_URL) ?>/styles.css">
<link rel="icon" href="<?= h(STATIC_URL) ?>/logo.svg">
</head>
<body>
<header class="top">
  <img src="<?= h(STATIC_URL) ?>/logo.svg" alt="Logo CloudAV" class="logo">
  <div>
    <h1>CloudAV</h1>
    <p>Sitio web sobre arquitectura de 3 capas en AWS · Evaluación Final Transversal CCY0010</p>
  </div>
</header>

<main>
  <section class="cards">
    <article class="card">
      <h2>Capa web (EC2 + ALB)</h2>
      <p class="big"><?= h($instancia) ?></p>
      <p>Zona de disponibilidad: <strong><?= h($az) ?></strong></p>
      <p>IP privada: <?= h($ipPriv) ?></p>
      <p class="hint">Recarga la página: el Application Load Balancer reparte las solicitudes entre las instancias del Auto Scaling Group en dos AZs.</p>
    </article>
    <article class="card <?= $dbOk ? 'ok' : 'err' ?>">
      <h2>Capa de datos (RDS Multi-AZ)</h2>
      <?php if ($dbOk): ?>
        <p class="big">Conectado</p>
        <p>Motor: MySQL <?= h($dbVersion) ?></p>
        <p>Registros almacenados: <strong><?= $total ?></strong></p>
        <p class="hint">Endpoint privado, accesible solo desde el Security Group de la capa web.</p>
      <?php else: ?>
        <p class="big">Sin conexión</p>
        <p class="hint"><?= h($dbError) ?></p>
      <?php endif; ?>
    </article>
    <article class="card">
      <h2>Almacenamiento (S3)</h2>
      <p class="big">Recursos estáticos</p>
      <p>La hoja de estilos, el logo y el diagrama se sirven desde el bucket S3 del proyecto.</p>
      <p class="hint"><?= h(STATIC_URL) ?></p>
    </article>
  </section>

  <section class="panel">
    <h2>Libro de visitas</h2>
    <form method="post" class="form">
      <input name="nombre" maxlength="80" placeholder="Tu nombre" required>
      <input name="mensaje" maxlength="255" placeholder="Mensaje" required>
      <button type="submit" <?= $dbOk ? '' : 'disabled' ?>>Guardar en RDS</button>
    </form>
    <table>
      <thead><tr><th>Fecha (UTC)</th><th>Nombre</th><th>Mensaje</th><th>Instancia</th><th>AZ</th></tr></thead>
      <tbody>
      <?php foreach ($visitas as $v): ?>
        <tr><td><?= h($v['creado']) ?></td><td><?= h($v['nombre']) ?></td><td><?= h($v['mensaje']) ?></td><td><?= h($v['instancia']) ?></td><td><?= h($v['zona']) ?></td></tr>
      <?php endforeach; ?>
      <?php if (!$visitas): ?><tr><td colspan="5" class="empty">Aún no hay registros.</td></tr><?php endif; ?>
      </tbody>
    </table>
  </section>

  <section class="panel">
    <h2>Arquitectura</h2>
    <img src="<?= h(STATIC_URL) ?>/arquitectura.svg" alt="Diagrama de arquitectura" class="diagram">
  </section>
</main>
<footer>Amanda Valenzuela · Soluciones Cloud (CCY0010) · Recursos etiquetados con sufijo -AV</footer>
</body>
</html>
