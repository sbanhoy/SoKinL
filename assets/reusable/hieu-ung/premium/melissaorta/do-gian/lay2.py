import re
s=open('/tmp/mel-gian/lay.py').read().replace('(.45,.6,.72)','(.3,.38,.52,.66,.8)').replace(".{k}.png'",".{k+3}.png'")
exec(s)
