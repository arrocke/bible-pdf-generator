import {BibleClient} from '@gracious.tech/fetch-client';
import { XMLParser,  } from 'fast-xml-parser'
import { render } from './template.js';

const TRANSLATION_ID = 'eng_bsb';

const client = new BibleClient();
const collection = await client.fetch_collection();
const extras = await collection.fetch_translation_extras(TRANSLATION_ID);
const books = collection.get_books(TRANSLATION_ID);
const translation = collection.get_translation(TRANSLATION_ID);

const parsedBooksContent = []
for (const book of books) {
    const bookContent = await collection.fetch_book(TRANSLATION_ID, book.id, 'html');
    const content = bookContent.get_whole({ attribute: false })


    const parser = new XMLParser({ preserveOrder: true, ignoreAttributes: false });
    const parsedContent = parser.parse(content);

    const context = { nodes: [], chapter: 1 }
    for (const node of parsedContent) {
        parseNode(node, context)
    }

    parsedBooksContent.push({
        bookName: book.name_local,
        bookCode: book.id,
        chapterCount: extras.get_chapters(book.id).length,
        content: context.nodes
    })

}

    console.log(render({
        translationName: translation.name_local,
        translationShortName: translation.name_local_abbrev,
        books: parsedBooksContent,
        attribution: translation.attribution
    }))

function parseParagraphNode(node, acc, chapter) {
    const tag = Object.getOwnPropertyNames(node)[0]
    switch (tag) {
        case '#text': {
            acc.push({ type: 'text', text: node[tag] })
            break
        }
        case 'sup': {
            const verseNumber = parseInt(node[tag][0]['#text']);
            acc.push({ type: 'verseNumber', chapter: chapter, verse: verseNumber })
            break
        }
        case 'span': {
            const isFootnote = node[':@']?.["@_class"] === 'fb-note'
            const isPsalmPrefix = node[':@']?.["@_class"] === 'fb-it'

            if (isFootnote) {
                const footnoteContent = node.span[0].span[1].span[0]['#text']
                acc.push({ type: 'footnote', content: footnoteContent })
                break
            } else if (isPsalmPrefix) {
                const text = node.span[0]['#text']
                acc.push({ type: 'text', text })
                break
            }

            throw new Error(`Span note that is not a footnote or psalm prefix: ${JSON.stringify(node, null, 2)}`)


            break
        }
        default: {
            throw new Error(`Unrecognized paragraph node: ${JSON.stringify(node, null, 2)}`)
        }
    }

    return acc
}

function parseNode(node, acc) {
    const tag = Object.getOwnPropertyNames(node)[0]
    switch (tag) {
            // Psalm 119 headings
        case 'h5':
            // Psalm book number
        case 'h2': {
            break
        }
        // Chapter number
        case 'h3': {
            acc.chapter = node[tag][0]['#text'];
            break
        }
        // Section heading
        case 'h4': {
            const heading = node[tag][0]['#text'];
            acc.nodes.push({ type: 'heading', text: heading })
            break
        }
        case 'p': {
            const parsedChildren = []
            for (const child of node[tag])  {
                parseParagraphNode(child, parsedChildren, acc.chapter)
            }
            acc.nodes.push({ type: 'paragraph', children: parsedChildren })
            break
        }
        default: {
            throw new Error(`Unrecognized node: ${JSON.stringify(node, null, 2)}`)
        }
    }
    return acc;
}


