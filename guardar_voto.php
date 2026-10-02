<?php
header('Content-Type: application/json; charset=utf-8');
if($_SERVER['REQUEST_METHOD']!=='POST'){http_response_code(405);echo json_encode(['ok'=>false,'error'=>'Método no permitido.']);exit;}
$data=json_decode(file_get_contents('php://input'),true);
if(!isset($data['votos'])||!is_array($data['votos'])||count($data['votos'])!==3){http_response_code(400);echo json_encode(['ok'=>false,'error'=>'Votación no válida.']);exit;}
$validPoints=[1=>5,2=>3,3=>1];$used=[];$clean=[];
foreach($data['votos'] as $v){$j=(int)($v['jugador']??0);$p=(int)($v['posicion']??0);$pts=(int)($v['puntos']??0);if($j<1||$j>6||!isset($validPoints[$p])||$validPoints[$p]!==$pts||in_array($j,$used,true)){http_response_code(400);echo json_encode(['ok'=>false,'error'=>'Datos de voto no válidos.']);exit;}$used[]=$j;$clean[]=[$j,$p,$pts];}
/* CAMBIA ESTOS DATOS POR LOS DE TU BASE DE DATOS EN PLESK */
$dbHost='localhost';$dbName='NOMBRE_BASE_DATOS';$dbUser='USUARIO_BASE_DATOS';$dbPass='CONTRASEÑA_BASE_DATOS';
try{$pdo=new PDO("mysql:host=$dbHost;dbname=$dbName;charset=utf8mb4",$dbUser,$dbPass,[PDO::ATTR_ERRMODE=>PDO::ERRMODE_EXCEPTION]);$pdo->beginTransaction();$st=$pdo->prepare('INSERT INTO votos (jugador,posicion,puntos) VALUES (?,?,?)');foreach($clean as $v)$st->execute($v);$pdo->commit();echo json_encode(['ok'=>true]);}catch(Throwable $e){if(isset($pdo)&&$pdo->inTransaction())$pdo->rollBack();http_response_code(500);echo json_encode(['ok'=>false,'error'=>'No se ha podido guardar el voto.']);}
?>
