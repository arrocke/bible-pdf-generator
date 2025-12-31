import { parseBible } from './parse-bible.js';
import { render } from './template.js';

const bibleData = await parseBible();

console.log(render({
    translationName: bibleData.translation.name_local,
    translationShortName: bibleData.translation.name_local_abbrev,
    books: bibleData.books,
    attribution: bibleData.translation.attribution
}))


