# The room as it looks behind a call: dark and out of focus, made once.
from PIL import Image,ImageFilter,ImageEnhance
im=Image.open('/tmp/prs/v2_phone.png').convert('RGB').resize((960,600)).filter(ImageFilter.GaussianBlur(9));ImageEnhance.Brightness(ImageEnhance.Color(im).enhance(.75)).enhance(.34).save('img/hush.webp',quality=82)
