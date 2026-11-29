#!/bin/bash
set -e
cd ~/workspace/cartoon-3d/krakatau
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
say voice/lines/l1.wav "Tau gak sih, letusan Krakatau tahun 1883 suaranya kedengaran sampai 4.800 kilometer!" "Speak Indonesian with a HIGH, excited, emphatic intonation on the opening words 'Tau gak sih' — like stressing a surprising hook — then keep going FAST and energetic, like a fun-facts short-video narrator."
say voice/lines/l2.wav "Dari Selat Sunda, bunyinya nyampe ke Pulau Rodrigues, dekat Madagaskar sana." "$FAST"
say voice/lines/l3.wav "Bahkan di Perth, Australia, orang-orang ngira itu suara tembakan meriam perang!" "$FAST"
say voice/lines/l4.wav "Padahal yang jaraknya cuma 160 kilometer aja, gendang telinganya pada pecah!" "$FAST"
say voice/lines/l5.wav "Habis itu datang tsunami setinggi 30 meter — 36 ribu orang tewas." "$FAST"
say voice/lines/l6.wav "Gelombang suaranya nggak berhenti — dia muterin bumi sampai tiga setengah kali!" "$FAST"
say voice/lines/l7.wav "Gunungnya sendiri lenyap ditelan laut." "$FAST"
say voice/lines/l8.wav "Tapi sekarang anaknya, Anak Krakatau, tumbuh lagi di titik yang sama — dan masih aktif sampai hari ini!" "$FAST"
echo ALL SYNTH DONE
