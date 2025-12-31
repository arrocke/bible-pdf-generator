import { parseBible } from './parse-bible.js';
import { parsePlanFile } from './parse-plan.js';
import { renderBible, renderPlan } from './template.js';

async function buildBible() {
    const bibleData = await parseBible();

    console.log(renderBible({
        translationName: bibleData.translation.name_local,
        translationShortName: bibleData.translation.name_local_abbrev,
        books: bibleData.books,
        attribution: bibleData.translation.attribution
    }))
}


async function buildPlan() {
    const bibleData = await parseBible();
    const planData = parsePlanFile('./build/plan.csv');

    console.log(renderPlan({
        translationName: bibleData.translation.name_local,
        translationShortName: bibleData.translation.name_local_abbrev,
        books: bibleData.books,
        attribution: bibleData.translation.attribution,
        plan: planData
    }))
}

buildPlan()
