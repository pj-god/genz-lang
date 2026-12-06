function lexer(input){
    const tokens = [];
    let cursor = 0;

    while(cursor < input.length){
        let char = input[cursor];

        if(/\s/.test(char)){
            cursor++;
            continue;
        }

        if(/[a-zA-Z]/.test(char)){
            let word = '';
            while(cursor < input.length && /[a-zA-Z0-9]/.test(input[cursor])){
                word += input[cursor];
                cursor++;
            }

            if(word === 'vibe' || word === 'clockIt'){
                tokens.push({
                    type : 'keyword',
                    value : word
                });
            }

            else{
                tokens.push({
                    type : 'identifier',
                    value : word
                });
            }

            continue;
        }

        if(/[0-9]/.test(char)){
            let num = '';
            while(cursor < input.length && /[0-9]/.test(input[cursor])){
                num += input[cursor];
                cursor++;
            }
            tokens.push({
                type : 'number',
                value : parseInt(num)
            });

            continue;
        }

        if(/[\+\-\*\/=]/.test(char)){
            tokens.push({
                type : 'operator',
                value : char
            });

            cursor++;

            continue;
        }
    }

    return tokens;

}

export { lexer }