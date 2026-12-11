const KEYWORDS = new Set(['vibe', 'clockIt', 'fr', 'nah', 'nocap', 'cap', 'and', 'or', 'not']);
const TWO_CHAR_OPS = ['==', '!=', '<=', '>='];

function lexer(input){
    const tokens = [];
    let cursor = 0;
    let line = 1;

    while(cursor < input.length){
        const char = input[cursor];

        if(char === '\n'){
            line++;
            cursor++;
            continue;
        }

        if(/\s/.test(char)){
            cursor++;
            continue;
        }

        // words
        if(/[a-zA-Z_]/.test(char)){
            let word = '';
            while(cursor < input.length && /[a-zA-Z0-9_]/.test(input[cursor])){
                word += input[cursor];
                cursor++;
            }
            tokens.push({
                type : KEYWORDS.has(word) ? 'keyword' : 'identifier',
                value : word,
                line
            });
            continue;
        }

        // numbers (with optional decimal part)
        if(/[0-9]/.test(char)){
            let num = '';
            while(cursor < input.length && /[0-9.]/.test(input[cursor])){
                num += input[cursor];
                cursor++;
            }
            tokens.push({ type : 'number', value : parseFloat(num), line });
            continue;
        }

        // strings
        if(char === '"'){
            cursor++;
            let str = '';
            while(cursor < input.length && input[cursor] !== '"'){
                if(input[cursor] === '\n') line++;
                str += input[cursor];
                cursor++;
            }
            if(cursor >= input.length){
                throw new Error(`Line ${line}: string was never closed`);
            }
            cursor++; 
            tokens.push({ type : 'string', value : str, line });
            continue;
        }

        // two-character operators
        const two = input.slice(cursor, cursor + 2);
        if(TWO_CHAR_OPS.includes(two)){
            tokens.push({ type : 'operator', value : two, line });
            cursor += 2;
            continue;
        }

        // one-character operators
        if('+-*/=<>'.includes(char)){
            tokens.push({ type : 'operator', value : char, line });
            cursor++;
            continue;
        }

        // brackets
        if('(){}'.includes(char)){
            tokens.push({ type : 'punctuation', value : char, line });
            cursor++;
            continue;
        }

        throw new Error(`Line ${line}: wasn't expecting character '${char}' gng`);
    }

    tokens.push({ type : 'eof', value : null, line });
    return tokens;
}

export { lexer }
