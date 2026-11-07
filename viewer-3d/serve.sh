#!/bin/bash
# Chay viewer local: mo http://127.0.0.1:8892/ tren trinh duyet
cd "$(dirname "$0")"
python3 -m http.server 8892 --bind 127.0.0.1
