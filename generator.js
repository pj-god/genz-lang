function codeGen(node){
    switch(node.type){
        case 'Program':
        case 'Block':
            return node.body.map(codeGen).join('\n');

        case 'Declaration':
            return node.value
                ? `let ${node.name} = ${codeGen(node.value)};`
                : `let ${node.name};`;

        case 'Assignment':
            return `${node.name} = ${codeGen(node.value)};`;

        case 'Print':
            return `console.log(${codeGen(node.expression)});`;

        case 'If': {
            let out = `if (${codeGen(node.condition)}) {\n${codeGen(node.thenBranch)}\n}`;
            if(node.elseBranch){
                out += node.elseBranch.type === 'If'
                    ? ` else ${codeGen(node.elseBranch)}`
                    : ` else {\n${codeGen(node.elseBranch)}\n}`;
            }
            return out;
        }

        case 'Binary': {
            const op = node.operator === '==' ? '==='
                     : node.operator === '!=' ? '!=='
                     : node.operator;
            return `(${codeGen(node.left)} ${op} ${codeGen(node.right)})`;
        }

        case 'Logical': {
            const op = node.operator === 'and' ? '&&' : '||';
            return `(${codeGen(node.left)} ${op} ${codeGen(node.right)})`;
        }

        case 'Unary': {
            const op = node.operator === 'not' ? '!' : node.operator;
            return `(${op}${codeGen(node.operand)})`;
        }

        case 'Boolean':    return String(node.value);

        case 'Number':     return String(node.value);
        case 'String':     return JSON.stringify(node.value);
        case 'Identifier': return node.name;

        default:
            throw new Error(`Unknown node type: ${node.type}`);
    }
}

export { codeGen }