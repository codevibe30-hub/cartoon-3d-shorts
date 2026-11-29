#!/bin/bash
set -e
cd ~/workspace/cartoon-3d/darvaza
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
say voice/lines/l1.wav "Tau gak sih, di Turkmenistan ada lubang api 70 meter yang nyala terus sejak 1971!" "Speak Indonesian with a HIGH, excited, emphatic intonation on the opening words 'Tau gak sih' — like stressing a surprising hook — then keep going FAST and energetic, like a fun-facts short-video narrator."
say voice/lines/l2.wav "Tahun 1971, geolog Soviet ngebor gas di Gurun Karakum — tanahnya tiba-tiba ambles!" "$FAST"
say voice/lines/l3.wav "Gas metana nyembur keluar tanpa henti dari lubang raksasa itu." "$FAST"
say voice/lines/l4.wav "Biar nggak bahaya, lubangnya dibakar. Katanya sih, padam dalam hitungan hari." "$FAST"
say voice/lines/l5.wav "Eh, 50 tahun lebih berlalu — apinya nggak padam-padam! Makanya dijuluki Pintu Neraka." "$FAST"
say voice/lines/l6.wav "Suhunya tembus 1.000 derajat Celsius — cukup buat melelehkan besi!" "$FAST"
say voice/lines/l7.wav "Satu orang pernah nekat turun ke dasarnya pakai baju tahan api — dan selamat!" "$FAST"
say voice/lines/l8.wav "Sampai hari ini apinya masih nyala. Pintu Neraka beneran nggak pernah tutup!" "$FAST"
echo ALL SYNTH DONE
