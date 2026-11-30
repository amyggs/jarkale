#!/usr/bin/env python3
# v2.18.233: pilotti ja app.jarkale.com saavat kehittäjän CHANGELOGista vain uusimman kohdan.
# Versionumero luetaan siitä (CHANGELOG[0].v); pilotti näyttää Mitä uutta -kohdassa PILOT_CHANGELOGin.
# Käyttö: strip-changelog.py lähde.html kohde.html versio
import sys
src, dst, ver = sys.argv[1], sys.argv[2], sys.argv[3]
s = open(src, encoding='utf-8').read()
h = 'const CHANGELOG=[\n'
i = s.index(h) + len(h)
e = s.index('\n];', i)
if not s[i:].startswith('  {v:"' + ver + '"'):
    sys.exit('CHANGELOGin ensimmäinen kohta ei ole v' + ver)
j = s.find('\n  {v:"', i + 1)
if 0 < j < e:
    s = s[:j] + s[e:]
open(dst, 'w', encoding='utf-8').write(s)
