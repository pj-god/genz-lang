const COMPARISON_OPS = ['==', '!=', '<', '>', '<=', '>='];

function parser(tokens){
    let current = 0;
    const peek = () => tokens[current];
    const next = () => tokens[current++];
    const check = (type, value) =>
        peek().type === type && (value === undefined || peek().value === value);
    const match = (type, value) => {
        if(check(type, value)){
            current++;
            return true;
        }
        return false;
    };
    const expect = (type, value, message) => {
        if(!check(type, value)){
            throw new Error(`Line ${peek().line}: ${message}`);
        }
        return next();
    };

    // ---------- statements ----------

    function parseStatement(){
        const token = peek();

        if(token.type === 'keyword'){
            if(token.value === 'vibe') return parseDeclaration();
            if(token.value === 'clockIt') return parsePrint();
            if(token.value === 'fr') return parseIf();
            if(token.value === 'nah'){
                throw new Error(`Line ${token.line}: 'nah' has no matching 'fr' before it`);
            }
            throw new Error(`Line ${token.line}: '${token.value}' can't start a statement (is there an 'fr' before this 'nah'?)`);
        }

        // assignment
        if(token.type === 'identifier'
            && tokens[current + 1].type === 'operator'
            && tokens[current + 1].value === '='){
            return parseAssignment();
        }

        throw new Error(`Line ${token.line}: gng... we ain't expecting '${token.value}' here`);
    }

    function parseDeclaration(){
        next(); // vibe
        const name = expect('identifier', undefined, "dawg. we expecting a variable name after 'vibe'").value;
        let value = null;
        if(match('operator', '=')){
            value = parseExpression();
        }
        return { type : 'Declaration', name, value };
    }

    function parseAssignment(){
        const name = next().value;
        next(); // =
        return { type : 'Assignment', name, value : parseExpression() };
    }

    function parsePrint(){
        next(); // clockIt
        return { type : 'Print', expression : parseExpression() };
    }

    function parseBlock(){
        expect('punctuation', '{', "expected '{' to start the block");
        const body = [];
        while(!check('punctuation', '}')){
            if(check('eof')){
                throw new Error(`Line ${peek().line}: block was never closed gng, missing '}'`);
            }
            body.push(parseStatement());
        }
        next(); // }
        return { type : 'Block', body };
    }

    function parseIf(){
        next(); // fr
        const condition = parseExpression();
        const thenBranch = parseBlock();
        let elseBranch = null;

        if(match('keyword', 'nah')){
            if(check('keyword', 'fr')){
                elseBranch = parseIf();       // nah fr ...  -> else-if chain
            } else {
                elseBranch = parseBlock();    // nah { ... } -> plain else
            }
        }

        return { type : 'If', condition, thenBranch, elseBranch };
    }

    // ---------- expressions----------

    function parseExpression(){
        return parseOr();
    }

    function parseOr(){
        let left = parseAnd();
        while(check('keyword', 'or')){
            next();
            const right = parseAnd();
            left = { type : 'Logical', operator : 'or', left, right };
        }
        return left;
    }

    function parseAnd(){
        let left = parseNot();
        while(check('keyword', 'and')){
            next();
            const right = parseNot();
            left = { type : 'Logical', operator : 'and', left, right };
        }
        return left;
    }

    function parseNot(){
        if(match('keyword', 'not')){
            return { type : 'Unary', operator : 'not', operand : parseNot() };
        }
        return parseComparison();
    }

    function parseComparison(){
        let left = parseAdditive();
        while(peek().type === 'operator' && COMPARISON_OPS.includes(peek().value)){
            const operator = next().value;
            const right = parseAdditive();
            left = { type : 'Binary', operator, left, right };
        }
        return left;
    }

    function parseAdditive(){
        let left = parseMultiplicative();
        while(check('operator', '+') || check('operator', '-')){
            const operator = next().value;
            const right = parseMultiplicative();
            left = { type : 'Binary', operator, left, right };
        }
        return left;
    }

    function parseMultiplicative(){
        let left = parseUnary();
        while(check('operator', '*') || check('operator', '/')){
            const operator = next().value;
            const right = parseUnary();
            left = { type : 'Binary', operator, left, right };
        }
        return left;
    }

    function parseUnary(){
        if(check('operator', '-')){
            next();
            return { type : 'Unary', operator : '-', operand : parseUnary() };
        }
        return parsePrimary();
    }

    function parsePrimary(){
        const token = peek();

        if(token.type === 'number'){
            next();
            return { type : 'Number', value : token.value };
        }
        if(token.type === 'string'){
            next();
            return { type : 'String', value : token.value };
        }
        if(token.type === 'identifier'){
            next();
            return { type : 'Identifier', name : token.value };
        }
        if(token.type === 'keyword' && (token.value === 'nocap' || token.value === 'cap')){
            next();
            return { type : 'Boolean', value : token.value === 'nocap' };
        }
        if(match('punctuation', '(')){
            const expr = parseExpression();
            expect('punctuation', ')', "expected ')' to close the bracket");
            return expr;
        }

        throw new Error(`Line ${token.line}: expected a value but found '${token.value ?? 'end of file'}'`);
    }
    
    // ---------- program ----------

    const ast = { type : 'Program', body : [] };
    while(!check('eof')){
        ast.body.push(parseStatement());
    }
    return ast;
}

export { parser }
