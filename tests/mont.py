from PIL import Image
import glob
fs=sorted(glob.glob('shots/*.png'))
for i in range(0,len(fs),4):
    ims=[Image.open(f).resize((390,844)) for f in fs[i:i+4]]
    W=Image.new('RGB',(400*len(ims)-10,844),'black')
    for j,im in enumerate(ims): W.paste(im,(j*400,0))
    W.save('m%02d.png'%(i//4))
