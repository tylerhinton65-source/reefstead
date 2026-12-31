"""Puts a logo in the bottom right corner of a finished film, the way the aquarium did until Dec 31 2026.
   The aquarium films without one, so a new logo or name never means filming again.
   python3 tools/filmlogo.py FILM.mp4 LOGO.png OUT.mp4 [width]   (needs ffmpeg; the logo is a PNG with a clear background)
   width: of the logo, in a picture of 1920. 420 suits a logo in two lines, 500 one in a single line. The sound is copied as it is."""
import subprocess, sys

film, logo, out = sys.argv[1:4]
width = int(sys.argv[4]) if len(sys.argv) > 4 else 420
chain = f'[1:v]scale={width}:-1:flags=lanczos,format=rgba,colorchannelmixer=aa=0.82[l];[0:v][l]overlay=W-w-52:H-h-48,format=yuv420p[v]'
subprocess.run(['ffmpeg', '-v', 'error', '-stats', '-y', '-i', film, '-i', logo, '-filter_complex', chain, '-map', '[v]', '-map', '0:a?',
                '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-maxrate', '20M', '-bufsize', '40M', '-c:a', 'copy',
                '-movflags', '+faststart', out], check=True)
