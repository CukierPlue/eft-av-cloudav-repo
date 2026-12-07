# CloudAV · Sitio web en arquitectura de 3 capas en AWS

Evaluación Final Transversal, **CCY0010 Soluciones Cloud**. Autora: **Amanda Valenzuela (AV)**.

Sitio web PHP desplegado en AWS Academy Learner Lab sobre una arquitectura de 3 capas:

| Capa | Servicio | Recurso (Name Tag) |
|---|---|---|
| Red | VPC 10.0.0.0/16 en 2 AZs, 2 subredes públicas, 2 privadas, IGW, tablas de ruteo | `VPC-AV`, `Subnet-Publica-A/B-AV`, `Subnet-Privada-A/B-AV`, `IGW-AV`, `RT-Publica-AV`, `RT-Privada-AV` |
| Presentación / web | Application Load Balancer + Auto Scaling Group (EC2 t3.micro, Amazon Linux 2023, Apache + PHP) | `ALB-AV`, `TG-AV`, `ASG-AV`, `LT-AV`, `EC2-Web-AV` |
| Datos | Amazon RDS MySQL **Multi-AZ** en subredes privadas, cifrado, backups automáticos 7 días | `RDS-AV` (`rds-av`), `DBSubnetGroup-AV` |
| Almacenamiento | Bucket S3 para recursos estáticos (CSS, logo, diagrama), versionado y cifrado | `S3-AV` (`s3-av-static-<cuenta>`) |
| Seguridad | Security Groups encadenados con menor privilegio | `SG-ALB-AV`, `SG-Web-AV`, `SG-RDS-AV` |

![Arquitectura](docs/arquitectura.png)

## Estructura

```
app/                 Código del sitio (index.php, health.php)
static/              Recursos estáticos que se publican en S3
infra/template.src.yaml  Plantilla CloudFormation (fuente)
infra/build.py       Inserta app/*.php en el UserData y genera infra/template.yaml
infra/template.yaml  Plantilla final que se despliega
deploy.sh            Script de despliegue para AWS CloudShell
docs/                Diagrama de arquitectura
```

## Despliegue

1. Iniciar el Learner Lab (Start Lab) y abrir la consola de AWS (región `us-east-1`).
2. Abrir **CloudShell**, copiar este repositorio y ejecutar:

```bash
python3 infra/build.py          # solo si se modificó app/
bash deploy.sh <TU_IP_PUBLICA>/32
```

3. Esperar `CREATE_COMPLETE` (RDS Multi-AZ tarda unos 15 a 25 minutos) y abrir la salida `SitioWebURL` (DNS del ALB).

## Flujo de tráfico

Usuario → Internet Gateway → ALB (SG-ALB-AV, HTTP 80 público) → instancias EC2 del ASG en dos AZs (SG-Web-AV, HTTP solo desde el ALB) → RDS MySQL en subred privada (SG-RDS-AV, 3306 solo desde SG-Web-AV). El navegador descarga los estáticos por HTTPS directamente desde S3 (solo lectura del prefijo `static/`).

## Notas de seguridad

- La base de datos no es accesible públicamente y las subredes privadas no tienen ruta a Internet.
- SSH (22) solo se permite desde la IP del administrador (`AdminCidr`).
- IMDSv2 obligatorio en las instancias; el bucket rechaza conexiones sin HTTPS.
- La clave de RDS se genera en CloudShell y no se guarda en el repositorio.
