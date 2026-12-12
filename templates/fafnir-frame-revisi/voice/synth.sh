#!/bin/bash
set -e
cd ~/workspace/cartoon-3d/fafnir-frame-revisi
S="python3 $HOME/workspace/custom-connectors/custom.speko/bin/speko_tts.py say --voice Puck --lang id"
FAST="Speak Indonesian FAST and energetic, like a fun-facts short-video narrator — quick pace, no long pauses."
mkdir -p voice/seg voice/lines
say() { # out text instructions
  local out=$1 text=$2 instr=$3
  if [ -s "$out" ]; then echo "skip $out"; return; fi
  if [ -n "$instr" ]; then
    $S --text "$text" --instructions "$instr" --out "$out"
  else
    $S --text "$text" --out "$out"
  fi
  echo "done $out"; sleep 9
}
# LINE 1 = the fused claim itself: "Tau gak sih" fused INTO the strangest claim, NO separate prologue.
say voice/lines/l1.wav "Tau gak sih kalau di Belanda, ada desa yang nggak punya jalan raya sama sekali — jalannya air semua!" "Speak Indonesian with a HIGH, excited, emphatic intonation on the opening words 'Tau gak sih' — like stressing a surprising hook — then keep going FAST and energetic, like a fun-facts short-video narrator."
say voice/lines/l2.wav "Namanya Giethoorn. Rumah-rumahnya berdiri di pulau-pulau kecil, halaman depannya langsung kanal!" "$FAST"
say voice/lines/l3.wav "Mau ke warung? Naik perahu. Anak sekolah? Naik perahu. Kirim paket? Perahu juga!" "$FAST"
say voice/lines/l4.wav "Mobil beneran dilarang masuk pusat desa. Warga parkir di pinggir desa, sisanya jalan kaki atau ngayuh perahu." "$FAST"
say voice/lines/l5.wav "Tapi jembatan kayunya ada 176 biji — dan hampir semuanya milik pribadi. Satu rumah, satu jembatan!" "$FAST"
say voice/lines/l6.wav "Perahunya juga unik: namanya whisper boat, perahu listrik yang suaranya nyaris nggak kedengeran." "$FAST"
say voice/lines/l7.wav "Pantes aja desa 2.800 orang ini dijuluki Venesia-nya Belanda — tapi versi super hijau dan super sepi." "$FAST"
say voice/lines/l8.wav "Tapi twist-nya: Giethoorn itu artinya tanduk kambing! Serius, tanduk kambing beneran." "$FAST"
say voice/lines/l9.wav "Tahun 1170, banjir besar menenggelamkan kambing-kambing liar di sini. Penduduk pertama nemuin ratusan tanduknya — terus desanya dinamain Geytenhoren: tanduk kambing!" "$FAST"
say voice/lines/l10.wav "Jadi ya: desa tanpa jalan raya, transportasinya perahu... dan namanya tanduk kambing!" "$FAST"
echo ALL SYNTH DONE
