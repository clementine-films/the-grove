# Test files for the Storyboard tests (sb2–sb4): three line-drawn images and a 12-second scratch track.
# python3 sbassets.py  → writes ./assets/ (the tests read /home/claude/harness/assets/)
from PIL import Image, ImageDraw
import wave, struct, math, os
os.makedirs('assets', exist_ok=True)
for i, c in enumerate([(240,232,220),(210,200,190),(180,170,160)]):
    im = Image.new('RGB', (1200,800), c); d = ImageDraw.Draw(im)
    d.line((0,560,1200,540), fill=(20,20,20), width=8); d.ellipse((480,180,720,420), outline=(20,20,20), width=8); d.rectangle((60,60,300,300), outline=(189,81,3), width=10)
    im.save(f'assets/img{i+1}.png')
w = wave.open('assets/track.wav', 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(8000)
w.writeframes(b''.join(struct.pack('<h', int(8000*math.sin(2*math.pi*220*t/8000)*(0.3+0.7*abs(math.sin(t/4000))))) for t in range(8000*12))); w.close()
