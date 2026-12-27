# Colour system

The launch palette is unchanged. The other twelve colours are collection studies only. Use at least 4.5:1 for body text, 3:1 for large text and essential graphic boundaries.

| Colour           | Token       | HEX     | Application        | Contrast             |
| ---------------- | ----------- | ------- | ------------------ | -------------------- |
| Obsidian Black   | --ink       | #0A0A0A | Dark canvas        | 18.80:1 on porcelain |
| Deep Charcoal    | --charcoal  | #191919 | Panel              | 16.70:1 on porcelain |
| Champagne Gold   | --gold      | #C6A76D | Emphasis on black  | 8.63:1 on ink        |
| Antique Bronze   | --bronze    | #8C7045 | Decorative rule    | 4.41:1 on porcelain  |
| Warm Ivory       | --ivory     | #F5F1EB | Display text       | 17.60:1 on ink       |
| Porcelain        | --porcelain | #FAF9F6 | Light canvas       | 18.80:1 on ink       |
| Silver Mist      | --mist      | #A7A7A7 | Muted text on dark | 8.23:1 on ink        |
| Deep Burgundy    | --wine      | #4A1525 | Editorial accent   | 14.00:1 on porcelain |
| Midnight Navy    | --navy      | #132039 | Collection study   | 15.42:1 on porcelain |
| Smoked Amber     | --amber     | #8F471D | Collection study   | 6.46:1 on porcelain  |
| Desert Sand      | --sand      | #DCC8AA | Collection study   | 12.15:1 on ink       |
| Deep Emerald     | --emerald   | #0E463C | Collection study   | 10.18:1 on porcelain |
| Velvet Burgundy  | --velvet    | #672039 | Collection study   | 10.83:1 on porcelain |
| Royal Plum       | --plum      | #442B51 | Collection study   | 11.66:1 on porcelain |
| Burnished Copper | --copper    | #AB633D | Collection study   | 4.35:1 on porcelain  |
| Frosted Silver   | --silver    | #CFD6DD | Collection study   | 13.50:1 on ink       |
| Rosewood         | --rosewood  | #783D43 | Collection study   | 7.83:1 on porcelain  |
| Warm Champagne   | --champagne | #E8D2AF | Collection study   | 13.45:1 on ink       |
| Forest Green     | --forest    | #243F32 | Collection study   | 10.89:1 on porcelain |
| Graphite         | --graphite  | #353638 | Collection study   | 11.49:1 on porcelain |

## Semantic mapping

Set data-theme to dark or light. Use --accent on --bg and invert on filled buttons. Avoid gold copy on ivory. Subtle borders are decorative. Test translucent overlays in context.

| Role        | Dark      | Light     | Contrast on respective backgrounds |
| ----------- | --------- | --------- | ---------------------------------- |
| --bg        | #0A0A0A   | #FAF9F6   | Surface or decoration              |
| --surface   | #191919   | #F5F1EB   | Surface or decoration              |
| --raised    | #353638   | #FFFFFF   | Surface or decoration              |
| --inverse   | #F5F1EB   | #0A0A0A   | Surface or decoration              |
| --text      | #F5F1EB   | #0A0A0A   | 17.60 / 18.80                      |
| --secondary | #D6CEC1   | #353638   | 12.69 / 11.49                      |
| --muted     | #A7A7A7   | #57544F   | 8.23 / 7.16                        |
| --accent    | #C6A76D   | #704D1A   | 8.63 / 7.21                        |
| --hover     | #E8D2AF   | #4F3512   | 13.45 / 10.78                      |
| --active    | #DCC8AA   | #4A1525   | 12.15 / 14.00                      |
| --border    | #89827A   | #77716B   | 5.22 / 4.58                        |
| --subtle    | #443F39   | #D7D0C6   | Surface or decoration              |
| --strong    | #F5F1EB   | #191919   | Surface or decoration              |
| --focus     | #FFE0A0   | #793409   | 15.48 / 8.64                       |
| --success   | #A7DFB9   | #243F32   | 13.10 / 10.89                      |
| --warning   | #F2C284   | #784300   | 12.09 / 7.67                       |
| --error     | #FFAFA9   | #851D2B   | 11.27 / 9.03                       |
| --info      | #ABD7FF   | #143D63   | 13.10 / 10.62                      |
| --disabled  | #A7A7A7   | #57544F   | 8.23 / 7.16                        |
| --overlay   | #000000A8 | #000000A8 | Surface or decoration              |
| --modal     | #191919   | #FAF9F6   | Surface or decoration              |
| --product   | #191919   | #F5F1EB   | Surface or decoration              |
| --editorial | #0A0A0A   | #FAF9F6   | Surface or decoration              |
| --admin     | #191919   | #F5F1EB   | Surface or decoration              |
