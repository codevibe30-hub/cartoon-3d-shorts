#!/bin/bash
# Singapura Permen Karet — VO synth via Speko (Google Puck), 8 lines.
cd ~/workspace/cartoon-3d/singapura-permen-karet
mkdir -p voice/lines
FAST="Speak Indonesian FAST and energetic, like a fun-facts short-video narrator — quick pace, no long pauses."
say() {
  local out="$1"; shift
  local text="$1"; shift
  local prompt="$1"
  python3 ~/workspace/custom-connectors/custom.speko/bin/speko_tts.py say --text "$text" --voice Puck --instructions "$prompt" --out "$out"
}
say voice/lines/l1.wav "Tau gak sih, di Singapura jualan permen karet bisa didenda lebih dari satu miliar rupiah!" "Speak Indonesian with a HIGH, excited, emphatic intonation on the opening words 'Tau gak sih' — like stressing a surprising hook — then keep going FAST and energetic, like a fun-facts short-video narrator."
sleep 9
say voice/lines/l2.wav "Sejak tahun sembilan dua, permen karet dilarang dijual dan diimpor di sana!" "$FAST"
sleep 9
say voice/lines/l3.wav "Gara-garanya permen karet ditempel di sensor pintu kereta MRT sampai pintunya macet!" "$FAST"
sleep 9
say voice/lines/l4.wav "Kereta sampai mogok, penumpangnya dipindah, semua gara-gara selembar permen karet!" "$FAST"
sleep 9
say voice/lines/l5.wav "Yang ketahuan impor bisa didenda seratus ribu dolar Singapura, atau penjara dua tahun!" "$FAST"
sleep 9
say voice/lines/l6.wav "Ngunyahnya sih nggak dilarang, yang dilarang itu jualan dan bawanya masuk!" "$FAST"
sleep 9
say voice/lines/l7.wav "Baru tahun dua ribu empat, permen karet obat boleh dijual pakai resep dokter!" "$FAST"
sleep 9
say voice/lines/l8.wav "Jadi di Singapura, permen karet itu bukan camilan receh, tapi barang selundupan!" "$FAST"
echo "--- synth done ---"
ls -la voice/lines/
