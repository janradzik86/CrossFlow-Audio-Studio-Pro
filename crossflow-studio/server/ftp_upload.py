#!/usr/bin/env python3
"""Real FTP Upload Client for CrossFlow Audio Studio Pro"""
import ftplib
import os
import sys

def main():
    if len(sys.argv) < 6:
        print("Usage: ftp_upload.py <host> <port> <user> <pass> <remote_dir> <local_file>")
        sys.exit(2)
    host, port, user, password, remote_dir, local_file = sys.argv[1:7]
    if not os.path.exists(local_file):
        print(f"ERROR: Local file not found: {local_file}")
        sys.exit(1)
    ftp = ftplib.FTP()
    ftp.connect(host, int(port), timeout=10)
    ftp.login(user or "anonymous", password or "")
    if remote_dir:
        try:
            ftp.cwd(remote_dir)
        except Exception:
            pass
    with open(local_file, "rb") as f:
        ftp.storbinary(f"STOR {os.path.basename(local_file)}", f)
    ftp.quit()
    print(f"OK: Uploaded {os.path.basename(local_file)} to {host}:{port}{remote_dir}")

if __name__ == "__main__":
    main()
