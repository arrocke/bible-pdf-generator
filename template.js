
/** @param {{ translationName: string; translationShortName: string; books: { bookName: string; bookCode: string; chapterCount: number }[], attribution: string }} */
export function renderBible({ translationName, translationShortName, books, attribution }) {
    let bookContent = renderBookIndex({ books });

    for (const book of books) {
        bookContent += renderBook(book)
    }

    return documentOutline({ title: translationName, shortTitle: translationShortName, attribution, content: bookContent })
}

export function renderPlan({ translationName, translationShortName, books, attribution, plan }) {
    let content = renderPlanIndex({ plan })

    for (let day = 0; day < plan.length; day++) {
        content += renderPlanDay({
            day: day + 1,
            planDay: plan[day],
            books
        })
    }

    return documentOutline({ title: translationName, shortTitle: translationShortName, attribution, content })
}

/** @param {{ bookName: string; bookCode: string; chapterCount: number }} */
export function renderBook({ bookName, bookCode, chapterCount, content }) {
    let bookContent = renderBookPreamble({ bookCode, chapterCount, bookName})

    bookContent += renderText({ nodes: content, bookName, bookCode })

    return bookContent
}

/** @param {{ bookCode: string chapterCount: number }} */
function renderChapterIndex({ bookCode, chapterCount }) {
    let content = `
        \\renewcommand{\\arraystretch}{1.5}
        \\begin{tabular}{r r r r r r r r r r}
    `

    for (let i = 0; i < chapterCount; i++) {
        content += `\\textbf{\\hyperlink{${bookCode}${i+1}}{${i+1}}}\n`

        if (i === chapterCount - 1) {
            continue
        }


        if (i % 10 === 9) {
            content += ' \\\\\n'
        } else {
            content += ' & '
        }
    }

    content += '\\end{tabular}'

    return content
}

/** @param {{ bookCode: string; }} */
function renderBibleHeaderIndexLinks({bookCode}) {
    return `
        \\fancyhead[R]{\\hyperlink{index}{Book Index}\\quad\\hyperlink{${bookCode}}{Chapter Index}}
    `
}

/** @param {{ bookCode: string chapterCount: number, bookName: string }} */
function renderBookPreamble({ bookCode, chapterCount, bookName }) {
    let content = `
        \\newpage
        ${renderBibleHeaderIndexLinks({ bookCode })}
        \\setcounter{footnote}{0}
        \\hypertarget{${bookCode}}{\\section*{${bookName}}}
    `

    content += renderChapterIndex({ bookCode, chapterCount })

    return content
}

function renderText({ nodes, bookCode, bookName, headingHint = true }) {
    let content = ''

    for (const node of nodes) {
        switch (node.type) {
            case 'heading': {
                content += `\n\n\\sectionheading{${node.text}}\n`
                break
            }
            case 'paragraph': {
                content += '\n\n';
                for (const child of node.children) {
                    switch(child.type) {
                        case 'verseNumber': {
                            if (child.verse === 1) {
                                content += ` \\chapterlabel{${bookCode}}{${child.chapter}}`
                                if (headingHint) {
                                    content += `\\markboth{${bookName} ${child.chapter}}{${bookName} ${child.chapter}}`
                                }
                            } else {
                                content += ` \\vnum{${child.verse}}`
                            }
                            break
                        }
                        case 'text': {
                            content += child.text
                            break
                        }
                        case 'footnote': {
                            content += `\\footnote{${child.content}} `
                        }
                    }
                }
                break
            }
        }
    }

    return content
}

/** @param {{ day: number, planDay: any }} */
function renderPlanDay({ day, planDay, books }) {
    let content = `
        \\newpage
        \\markboth{Day ${day}}{Day ${day}}
        \\fancyhead[R]{\\hyperlink{index}{Plan Index}}
        \\setcounter{footnote}{0}
        \\hypertarget{day${day}}{\\section*{Day ${day}: ${planDay.text}}}
    `

    for (const reference of planDay.references) {
        content += `\n\n\\vspace{1em}\\textbf{\\large ${reference.text}}\n\n`

        const book = books.find(book => book.bookCode === BOOK_CODE_MAP[reference.bookCode])
        if (!book) {
            console.error(`book ${reference.bookCode} not found`)
            continue
        }

        let startIndex = book.content.findIndex(node => {
            if (node.type !== 'paragraph') {
                return false
            }

            return node.children.some(child =>
                child.type === 'verseNumber' &&
                child.chapter === reference.startChapter
            )
        })
        if (book.content[startIndex - 1]?.type === 'heading') {
            startIndex -= 1;
        }

        let endIndex = book.content.findIndex(node => {
            if (node.type !== 'paragraph') {
                return false
            }

            return node.children.some(child => 
                child.type === 'verseNumber' &&
                (child.chapter > reference.endChapter || (child.chapter === reference.endChapter && child.verseNumber > reference.endVerse))
            )
        })
        if (endIndex === -1) {
            endIndex = book.content.length
        }
        if (book.content[endIndex - 1]?.type === 'heading') {
            const lastNode = book.content[endIndex]
            const verseNumberNode = lastNode?.children[0]
            const passageEndsWithinParagraph = verseNumberNode?.type === 'verseNumber' && (verseNumberNode.chapter < reference.endChapter || (verseNumberNode.chapter === reference.endChapter && verseNumberNode.verseNumber <= reference.endVerse))

            if (!passageEndsWithinParagraph) {
                endIndex -= 1;
            }
        }

        const nodes = book.content.slice(startIndex, endIndex)

        content += renderText({ nodes, bookCode: book.bookCode, bookName: book.bookName, headingHint: false })
    }

    return content
}

/** @param {{ books: { bookName: string; bookCode: string; }[] }} */
function renderBookIndex({ books }) {
    var bookContent = `
        \\thispagestyle{empty}
        \\hypertarget{index}{}
        \\renewcommand{\\arraystretch}{1.5}
        \\begin{center}
        \\begin{tabular}{l@{\\hskip 4em} l @{\\hskip 4em}l}
    `


    const bookRows = [books.slice(0, 22), books.slice(22, 44), books.slice(44, 66)]

    for (let r = 0; r < bookRows[0].length; r++) {
        if (r > 0) {
            bookContent += ' \\\\\n'
        }

        let book = bookRows[0][r];
        bookContent += `\\textbf{\\hyperlink{${book.bookCode}}{${book.bookName}}}\n`

        book = bookRows[1][r];
        bookContent += ` & \\textbf{\\hyperlink{${book.bookCode}}{${book.bookName}}}\n`

        book = bookRows[2][r];
        bookContent += ` & \\textbf{\\hyperlink{${book.bookCode}}{${book.bookName}}}\n`
    }

    bookContent += `
        \\end{tabular}\\end{center}
    `

    return bookContent
}

/** @param {{ plan: Array<{ text: string }> }} */
function renderPlanIndex({ plan }) {
    var content = `
        \\thispagestyle{empty}
        \\hypertarget{index}{}
        \\renewcommand{\\arraystretch}{1.5}
    `

    for (let i = 0; i < plan.length; i++) {
        const planDay = plan[i]
        content += `\n\n\\textbf{\\hyperlink{day${i+1}}{Day ${i+1}: ${planDay.text}}}\n`
    }


    // The following was an attempt to make two columns of plan days,
    // but doesn't work with longer reference strings

    /*
    const pageSize = 50

    const pages = Math.ceil(plan.length / pageSize)

    for (let p = 0; p < pages; p++) {
        if (p > 0) {
            content += '\\newpage'
        }

        content += `
            \\begin{center}
            \\begin{tabular}{l@{\\hskip 4em} l @{\\hskip 4em}l}
        `

        const start = p * pageSize

        const colSize = Math.ceil(Math.min(plan.length - start, pageSize) / 2)

        const rows = [plan.slice(start, start + colSize), plan.slice(start + colSize, start + pageSize)]

        for (let r = 0; r < rows[0].length; r++) {
            if (r > 0) {
                content += ' \\\\\n'
            }

            const index = start + r + 1

            let planDay = rows[0][r];
            content += `\\textbf{\\hyperlink{day${index}}{${index}: ${planDay.text}}}\n`

            planDay = rows[1][r];
            if (planDay) {
                content += ` & \\textbf{\\hyperlink{day${index + colSize}}{${index + colSize}: ${planDay.text}}}\n`
            }
        }

        content += `
            \\end{tabular}\\end{center}
        `
    }
    */

    return content
}

function documentOutline({ title, shortTitle, attribution, content }) {
    return `\\documentclass[14pt]{extarticle}
    \\usepackage[margin=1in]{geometry}
    \\usepackage[colorlinks=true, linkcolor=blue!90]{hyperref}
    \\usepackage{fancyhdr}
    \\usepackage{xcolor}

    \\color{black}

    \\setlength{\\parindent}{0pt}
    \\setlength{\\parskip}{0.3em}
    \\setlength{\\headheight}{17pt}

    % Smaller verse and chapter numbers
    \\newcommand{\\vnum}[1]{{\\scriptsize #1}\\,}

    \\newcommand{\\sectionheading}[1]{\\vspace{0.7em}\\textbf{\\normalsize #1}\\par\\vspace{0.2em}}

    % Chapter label (linked back to chapter index)
    \\newcommand{\\chapterlabel}[2]{\\hypertarget{#1#2}{}\\vnum{#2:1}}

    \\pagestyle{fancy}
    \\fancyhead[L]{\\leftmark}
    \\fancyhead[C]{\\headertitle}

    \\title{${title}}
    \\author{}
    \\date{}
    \\newcommand{\\headertitle}{${shortTitle}}


    \\begin{document}

    \\maketitle
    \\vspace{-5em}

    ${content}

    \\end{document}
    `
}


const BOOK_CODE_MAP = {
  "Gen": "gen",
  "Ex": "exo",
  "Lev": "lev",
  "Num": "num",
  "Deut": "deu",
  "Josh": "jos",
  "Jdg": "jdg",
  "Rut": "rut",
  "1 Sa": "1sa",
  "2 Sa": "2sa",
  "1 Kgs": "1ki",
  "2 Kgs": "2ki",
  "1 Chr": "1ch",
  "2 Chr": "2ch",
  "Ezr": "ezr",
  "Neh": "neh",
  "Est": "est",
  "Job": "job",
  "Ps": "psa",
  "Pro": "pro",
  "Ecc": "ecc",
  "Sos": "sng",
  "Isa": "isa",
  "Jer": "jer",
  "Lam": "lam",
  "Eze": "ezk",
  "Dan": "dan",
  "Hos": "hos",
  "Joe": "jol",
  "Amo": "amo",
  "Oba": "oba",
  "Jon": "jon",
  "Mic": "mic",
  "Nah": "nam",
  "Hab": "hab",
  "Zep": "zep",
  "Hag": "hag",
  "Zec": "zec",
  "Mal": "mal",
  "Mat": "mat",
  "Mk": "mrk",
  "Luk": "luk",
  "John": "jhn",
  "Acts": "act",
  "Rom": "rom",
  "1 Co": "1co",
  "2 Co": "2co",
  "Gal": "gal",
  "Eph": "eph",
  "Phil": "php",
  "Col": "col",
  "1 Th": "1th",
  "2 Th": "2th",
  "1 Ti": "1ti",
  "2 Ti": "2ti",
  "Tit": "tit",
  "Phlm": "phm",
  "Heb": "heb",
  "Jam": "jas",
  "1 Pe": "1pe",
  "2 Pe": "2pe",
  "1 Jn": "1jn",
  "2 Jn": "2jn",
  "3 Jn": "3jn",
  "Jude": "jud",
  "Rev": "rev"
};
