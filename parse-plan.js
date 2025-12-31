import { readFileSync } from 'fs'

const REFERENCE_REGEX = /((?:\d )?\w+)(?: (\d+)(?::(\d+))?(?:-(\d+)(?::(\d+))?)?)?/

export function parsePlanFile(fileName) {
    const fileData = readFileSync(fileName, { encoding: 'utf8' })

    const rows = fileData.split('\n').slice(1)

    const parsedDays = []
    
    for (const row of rows) {
        const referencesText = JSON.parse(row.split(',')[1])
        const references = referencesText.split(';')

        const parsedReferences = []

        for (const reference of references) {
            const match = REFERENCE_REGEX.exec(reference) 
            if (!match) {
                console.error(`${reference} does not match REGEX`)
                continue;
            }

            parsedReferences.push({
                text: reference.trim(),
                bookCode: match[1],
                startChapter: parseInt(match[2] ?? 1),
                startVerse: parseInt(match[3] ?? 1),
                endChapter: parseInt(match[4] ?? match[2] ?? 1000),
                endVerse: parseInt(match[5] ?? 1000)
            })
        }

        parsedDays.push({ text: referencesText, references: parsedReferences })
    }

    return parsedDays
}
