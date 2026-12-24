# Polymath

A card catalogue of ideas worth knowing. Read a card in three minutes, or the long read behind it. Answer two questions, explain it back, file it. It returns just before you would forget it.

**Open:** https://polymath-cards.vercel.app

![Polymath on a computer and a phone](../docs/polymath.jpg)

## What is in it
- 60 written cards in ten drawers, each with four ideas, a picture to hold on to, two questions and a line worth saying out loud
- 60 long reads, one behind every card: six chapters, where people go wrong, and what to read next. About 34,000 words in all
- 14 things to play with inside them: savings that grow, a forgetting curve, the prisoner's dilemma against five strangers, a double slit, the Game of Life, a bakery's books and more
- **Ask for any card**: type a subject and a card is cut from its Wikipedia article in your browser. The article can be read in the app too, chapter by chapter
- **On this day**, from Wikipedia's daily feed
- A filed card comes back after 1 day, then 3, 7, 21 and 60. Miss one and it returns tomorrow
- **Threads**: 79 strings between cards that explain each other. File both ends and the string turns red
- No account, no key, no server. Your cards stay in your browser, and a code moves them to another device

## Files
- `cards1.js`, `cards2.js`: the written cards. The first line of each file says what the letters mean. In a question the right answer comes first and the page shuffles them
- `deep1.js` to `deep4.js`: the long reads. The first two hold chapters 1 to 4, the others chapters 5 and 6
- `toys.js`: the things to play with
- `live.js`: turns an article into a card. It only quotes the article. It picks clear sentences, hides a year or asks which part a line is from, and never writes a sentence of its own
- `app.js`: the pages, the return dates and the map

## Checking a change
`node polymath/test.js` checks that every card and long read is complete, every thread leads somewhere and no answer appears twice.

## Sources and licences
The long reads were written from general knowledge. Each names the papers or books to check it against.

Live cards quote Wikipedia, under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/), with a link to the article on each card.
