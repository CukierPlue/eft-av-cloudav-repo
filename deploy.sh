#!/bin/bash
# Despliegue del proyecto EFT CCY0010 (Amanda Valenzuela - AV) en AWS Academy Learner Lab.
# Ejecutar desde AWS CloudShell:  bash deploy.sh <IP_PUBLICA_ADMIN>/32
set -euo pipefail
cd "$(dirname "$0")"

STACK=EFT-AV
ADMIN_CIDR="${1:-0.0.0.0/32}"
ACCOUNT=$(aws sts get-caller-identity --query Account --output text)
BUCKET="s3-av-static-${ACCOUNT}"

# Clave de RDS generada una sola vez y guardada solo en el home de CloudShell
if [ ! -f ~/.av-db-pass ]; then
  openssl rand -base64 48 | tr -dc 'A-Za-z0-9' | head -c 20 > ~/.av-db-pass
  chmod 600 ~/.av-db-pass
fi
PASS=$(cat ~/.av-db-pass)

if aws cloudformation describe-stacks --stack-name "$STACK" >/dev/null 2>&1; then
  echo "El stack $STACK ya existe: se actualiza."
  aws cloudformation update-stack --stack-name "$STACK" --template-body file://infra/template.yaml \
    --parameters ParameterKey=DBPassword,ParameterValue="$PASS" ParameterKey=AdminCidr,ParameterValue="$ADMIN_CIDR" \
    --tags Key=Proyecto,Value=EFT-CCY0010 Key=Autora,Value=AV || true
else
  aws cloudformation create-stack --stack-name "$STACK" --template-body file://infra/template.yaml \
    --parameters ParameterKey=DBPassword,ParameterValue="$PASS" ParameterKey=AdminCidr,ParameterValue="$ADMIN_CIDR" \
    --tags Key=Proyecto,Value=EFT-CCY0010 Key=Autora,Value=AV
fi

echo "Esperando que exista el bucket $BUCKET ..."
until aws s3api head-bucket --bucket "$BUCKET" 2>/dev/null; do sleep 10; done
aws s3 sync static/ "s3://${BUCKET}/static/" --delete
echo "Recursos estaticos subidos a s3://${BUCKET}/static/"
echo "Creacion en curso (RDS Multi-AZ tarda ~15-25 min). Seguimiento:"
echo "  aws cloudformation describe-stacks --stack-name $STACK --query 'Stacks[0].[StackStatus,Outputs]'"
