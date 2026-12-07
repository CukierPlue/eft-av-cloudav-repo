import sys, yaml, os
here=os.path.dirname(os.path.abspath(__file__)); root=os.path.dirname(here)
src=open(os.path.join(here,'template.src.yaml')).read()
def block(name):
    code=open(os.path.join(root,'app',name)).read().rstrip('\n')
    code=code.replace('${','${!')  # escape para Fn::Sub
    return '\n'.join(('            '+l) if l else '' for l in code.split('\n')).lstrip()
out=src.replace('__INDEX_PHP__',block('index.php')).replace('__HEALTH_PHP__',block('health.php'))
open(os.path.join(here,'template.yaml'),'w').write(out)
# validar YAML (con tags CFN)
class L(yaml.SafeLoader): pass
L.add_multi_constructor('!', lambda l,s,n: None)
yaml.load(out, Loader=L); print('template.yaml OK', len(out), 'bytes')
