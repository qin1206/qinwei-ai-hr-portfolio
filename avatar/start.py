from pathlib import Path
import getpass, hashlib, os, secrets
import uvicorn
os.chdir(Path(__file__).resolve().parent)
if __name__ == '__main__':
    password = getpass.getpass('设置本次本地后台密码（输入时不显示）：')
    if not password:
        raise SystemExit('请设置密码后启动。')
    salt = secrets.token_bytes(16)
    os.environ['AVATAR_ADMIN_PASSWORD_HASH'] = salt.hex()+':'+hashlib.scrypt(password.encode(),salt=salt,n=16384,r=8,p=1).hex()
    os.environ['AVATAR_ADMIN_USERNAME'] = 'qinwei'
    print('访客 http://127.0.0.1:8001/  后台 http://127.0.0.1:8001/admin')
    uvicorn.run('backend.server:app', host='127.0.0.1', port=8001)
