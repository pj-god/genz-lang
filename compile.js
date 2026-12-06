import { lexer } from "./lexer.js";
import { parser } from "./parser.js";
import { codeGen } from "./generator.js";

function compiler(input){
    const tokens = lexer(input);
    const ast = parser(tokens);
    const execCode = codeGen(ast);
    return execCode;
}

function runner(input){
    eval(input);
}

const code = `
vibe x = 10
vibe y = 20
vibe sum = x + y
clockIt sum`;

const exec = compiler(code);
runner(exec);