$FF = "C:\Users\ASUS\AppData\Local\hermes\tools\ffmpeg-9.0.1-win32-x64\bin\ffmpeg.exe"
$SHOTS = "C:\Users\ASUS\helpfy\video-shots"
$CLIPS = "C:\Users\ASUS\helpfy\video-clips"
New-Item -ItemType Directory -Force -Path $CLIPS | Out-Null

# Ken Burns zoom-in for each still (4s @ 30fps, 1920x1080)
$shots = @("01-home","02-exchange","03-housing","04-visa","05-courses")
$dirs = @(0.0008, 0.0010, 0.0009, 0.0011, 0.0010)  # slightly different speeds
$pans  = @("1","1","1","1","1")

for ($i=0; $i -lt $shots.Count; $i++) {
  $in  = "$SHOTS\$($shots[$i]).png"
  $out = "$CLIPS\clip$i.mp4"
  $d   = $dirs[$i]
  # zoompan: slow zoom from 1.0 to ~1.15 over 120 frames (4s), centered
  $vf = "scale=3840:-2,zoompan=z='1+${d}*on':d=120:s=1920x1080:fps=30,format=yuv420p"
  & $FF -y -loop 1 -t 4 -i $in -vf $vf -c:v libx264 -crf 18 -preset medium -an $out 2>$null
  if (Test-Path $out) { Write-Host "clip$i OK" } else { Write-Host "clip$i FAIL" }
}

# Build concat list with 0.6s crossfades
$list = @()
for ($i=0; $i -lt $shots.Count; $i++) { $list += "file '$CLIPS\clip$i.mp4'" }
$list | Set-Content "$CLIPS\list.txt" -Encoding ASCII

Write-Host "Clips done. Concatenating..."
& $FF -y -f concat -safe 0 -i "$CLIPS\list.txt" -c copy "$CLIPS\raw.mp4" 2>$null
Write-Host "raw.mp4: " (Test-Path "$CLIPS\raw.mp4")
