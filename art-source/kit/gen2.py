import torch,sys,time
from diffusers import StableDiffusionInpaintPipeline,LCMScheduler
from PIL import Image
torch.set_num_threads(2)
p=StableDiffusionInpaintPipeline.from_pretrained('Uminosachi/realisticVisionV51_v51VAE-inpainting',torch_dtype=torch.bfloat16,use_safetensors=True,low_cpu_mem_usage=True)
p.scheduler=LCMScheduler.from_config(p.scheduler.config);p.load_lora_weights('latent-consistency/lcm-lora-sdv1-5');p.fuse_lora()
i=Image.open('in2.png');m=Image.open('mask.png');steps=int(sys.argv[2]);g=float(sys.argv[3])
pr='vintage 1960s black and white press photograph of a soldier standing outdoors in harsh sunlight, baggy cotton drill army trousers with deep creases and bright sunlit folds all the way down to the ankles, worn black leather lace-up army boots, plain light grey backdrop, sharp grainy film photo'
ng='smooth plain dark trousers, drawing, cartoon, cgi, blurry, deformed, extra legs, extra feet, text, colour, glossy fashion'
for s in map(int,sys.argv[1].split(',')):
 t=time.time();o=p(prompt=pr,negative_prompt=ng,image=i,mask_image=m,width=512,height=768,num_inference_steps=steps,guidance_scale=g,strength=float(sys.argv[4]),generator=torch.Generator().manual_seed(s));o.images[0].save(f'{sys.argv[5]}{s}.png');print(s,round(time.time()-t),o.nsfw_content_detected,flush=True)
