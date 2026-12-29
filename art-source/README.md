# Card art

The source art for every leader series and Vault Legend, kept so any card can be changed later. Nothing here is loaded by the game. The finished pictures are in `assets/series`, `assets/legends` and `assets/packs`.

## Set up once

    pip install pillow numpy opencv-python rembg onnxruntime playwright
    sh setup.sh

This unpacks everything into `art-source/work`, which isn't saved to the project. Set `CHROME` to a browser's path if Playwright has none of its own.

## Swap a photo (about a minute)

For the everyday series: Green Wave (gw), Please Explain (pe), The Crossbench (cb), True Believers (tb) and Broad Church (bc).

    python3 everyday.py ruler new-photo.jpg
    python3 everyday.py photo tb-05 new-photo.jpg TOP CHIN MIDDLE

The first makes a copy of the photo with a ruler on it. Read off the top of the hair, the chin and the middle of the face, and give them to the second, which cuts the person out, lines them up and writes both sides to `assets/series` and the bigger copies the 3D packs use. Add a fourth number for a bigger or smaller head; 200 is usual. The new photo and its numbers are saved in `photos`.

To change words, edit the row in `everyday.py` (tb, bc) or `kit/popcard.py` (gw, pe, cb), then `python3 everyday.py make tb-05`. If you edit in `kit`, run `setup.sh` again first.

Look at every new card up close before using it. Never change someone's face.

## The other series

Each is made by its own script. Run it from `art-source/work`, then `export.py` writes the finished pictures.

| Cards | Cut-outs and photos | Card design |
| --- | --- | --- |
| State Heroes | `popcut.py`, `popimg.py st`, `flags.py` | `state.py` |
| Upper House, Lower House | `chcut.py`, `chimg.py` | `chamber.py` |
| Cabinet-in-Confidence | `cabcut.py`, `cabtex.py` | `cabinet.py` |
| The Concession | `dep.py` | `conc2.py`, `flick.py` for Latham |
| Acting PM | `ander.py` | `acting2.py` |
| The Dispatch Box | `disp_img.py` | `vs.py` |
| Vault Legends | the `_img`, `_sig` and `cut` scripts named after each person | `legends_out.py`, then `legends_view.py` |
| Foil packs | `packs3d` | `packs3d/art.py`; see also `campaign-v2/pack-pictures.py` |

`kit/PLAN-NOTES.md` has the decisions behind each design. Pictures in `kit/img` are compressed copies.

Which photos to replace first: [LOW-RES.md](LOW-RES.md).

## Menu Desk

`python3 desk/props.py` draws the mug and lamp on the main menu and writes them to `assets/menu`.
