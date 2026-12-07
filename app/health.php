<?php
// Health check del Target Group (no depende de la BD para no retirar instancias sanas)
http_response_code(200);
header('Content-Type: text/plain');
echo "OK";
