#!/bin/bash
# Raja Ampat — VO synth via Speko (Google Puck), 8 lines.
cd ~/workspace/cartoon-3d/raja-ampat
mkdir -p voice/lines
FAST="Speak Indonesian FAST and energetic, like a fun-facts short-video narrator — quick pace, no long pauses."
say() {
  local out="$1"; shift
  local text="$1"; shift
  local prompt="$1"
  python3 ~/workspace/custom-connectors/custom.speko/bin/speko_tts.py say --text "$text" --voice Puck --instructions "$prompt" --out "$out"
}
say voice/lines/l1.wav "Tau gak sih, 75 persen karang dunia hidup di satu tempat di Papua!" "Speak Indonesian with a HIGH, excited, emphatic intonation on the opening words 'Tau gak sih' — like stressing a surprising hook — then keep going FAST and energetic, like a fun-facts short-video narrator."
sleep 9
say voice/lines/l2.wav "Namanya Raja Ampat, Empat Raja, rumah bagi 600 jenis karang keras!" "$FAST"
sleep 9
say voice/lines/l3.wav "Lebih dari 1.500 jenis ikan berenang di sini, terbanyak di planet ini!" "$FAST"
sleep 9
say voice/lines/l4.wav "Sekali menyelam di Tanjung Kri, ilmuwan menghitung 374 jenis ikan sekaligus!" "$FAST"
sleep 9
say voice/lines/l5.wav "Itu rekor dunia, tak ada tempat lain yang menandingi!" "$FAST"
sleep 9
say voice/lines/l6.wav "Arus Pasifik dan Hindia bertemu di sini, memberi makan semua terumbu!" "$FAST"
sleep 9
say voice/lines/l7.wav "Tapi satu kapal pesiar pernah menabrak karang ini, menghancurkan 1.600 meter persegi!" "$FAST"
sleep 9
say voice/lines/l8.wav "Jadi Raja Ampat surga laut dunia, yang harus kita jaga!" "$FAST"
echo "--- synth done ---"
ls -la voice/lines/
