import { lexer } from "./lexer.js";
import { parser } from "./parser.js";

function compiler(input){
    const tokens = lexer(input);
    const ast = parser(tokens);
}
const code = ``;
compiler(code)