# Styrktarsafnið – styrkur.kerfi.pro

Íslenskur vefur með styrktaræfingum til að gera heima. Statískur, án gagnagrunns. Byggður á [yoga-vefur](https://github.com/Reynir-Kerfi/yoga-vefur).

- `data.js`: æfingar (`EX`) með texta og teikningum, kennslumyndbönd (`VIDEO`) og æfingatímar (`CLASSES`). Tenglar milli tíma og æfinga verða til sjálfkrafa.
- `programm.js`: velur æfingar í prógramm, reiknar álag á viku og leggur til þyngingu.
- `app.js`: síður, teikningar, leit, æfingadagur og vistun í vafranum.
- `index.html`: útlit, líka prentútgáfa prógramma.

Skipting vöðvahópa eftir dögum er í `SPLIT` í `programm.js`: 1 dagur er allur líkaminn, frá 2 dögum skiptast hóparnir á daga.

`node test.js` sannreynir gögnin og prógrömmin. Þegar breyting fer á `main` keyrir GitHub prófið og birtir vefinn (Settings > Pages > Source: GitHub Actions).
