/**
 * Analisador estrutural do código da criança.
 *
 * Roda dentro do Pyodide, em um escopo separado, e devolve JSON com fatos do
 * código lidos pelo módulo `ast`. Nada aqui executa o código da criança.
 */
export const ANALISADOR_PYTHON = String.raw`
import ast
import json

SIMBOLOS = {
    "Add": "+",
    "Sub": "-",
    "Mult": "*",
    "Div": "/",
    "FloorDiv": "//",
    "Mod": "%",
    "Pow": "**",
}

COMPARACOES = {
    "Eq": "==",
    "NotEq": "!=",
    "Lt": "<",
    "LtE": "<=",
    "Gt": ">",
    "GtE": ">=",
    "In": "in",
    "NotIn": "not in",
    "Is": "is",
    "IsNot": "is not",
}


class Analisador(ast.NodeVisitor):
    def __init__(self):
        self.chamadas = []
        self.acessos = []
        self.atribuicoes = []
        self.operacoes = []
        self.comparacoes = []
        self.lacos = []
        self.prints = []
        self.printsNoIf = []
        self.printsNoLaco = []
        self.constantes = {}
        self.dentroIf = 0
        self.dentroLaco = 0

    def _texto(self, no):
        try:
            return ast.unparse(no)
        except Exception:
            return ""

    def _nome(self, no):
        if isinstance(no, ast.Name):
            return no.id
        if isinstance(no, ast.Attribute):
            base = self._texto(no.value)
            if base:
                return base + "." + no.attr
            return no.attr
        return self._texto(no)

    def _numero(self, no):
        if isinstance(no, ast.Name):
            return self.constantes.get(no.id)
        if isinstance(no, ast.Constant):
            return no.value
        if isinstance(no, ast.UnaryOp) and isinstance(no.op, ast.USub):
            valor = self._numero(no.operand)
            return -valor if isinstance(valor, (int, float)) else None
        if isinstance(no, ast.Call) and isinstance(no.func, ast.Name):
            if no.func.id == "len" and len(no.args) == 1:
                alvo = self._numero(no.args[0])
                if alvo is None:
                    return None
                try:
                    return len(alvo)
                except Exception:
                    return None
        try:
            return ast.literal_eval(no)
        except Exception:
            return None

    def visit_Call(self, no):
        nome = self._nome(no.func)
        if nome:
            self.chamadas.append(nome)
            if "." in nome:
                self.chamadas.append(nome.rsplit(".", 1)[-1])
        if nome == "print":
            argumentos = ", ".join(self._texto(a) for a in no.args)
            self.prints.append(argumentos)
            if self.dentroIf:
                self.printsNoIf.append(argumentos)
            if self.dentroLaco:
                self.printsNoLaco.append(argumentos)
        self.generic_visit(no)

    def visit_Attribute(self, no):
        texto = self._texto(no)
        if texto:
            self.acessos.append(texto)
        self.generic_visit(no)

    def visit_Subscript(self, no):
        texto = self._texto(no)
        if texto:
            self.acessos.append(texto)
        self.generic_visit(no)

    def visit_Assign(self, no):
        valor = self._texto(no.value)
        for alvo in no.targets:
            if isinstance(alvo, ast.Name):
                self.atribuicoes.append({"nome": alvo.id, "valor": valor})
                numero = self._numero(no.value)
                if numero is not None:
                    self.constantes[alvo.id] = numero
        self.generic_visit(no)

    def visit_AugAssign(self, no):
        if isinstance(no.target, ast.Name):
            simbolo = SIMBOLOS.get(type(no.op).__name__)
            if simbolo:
                nome = no.target.id
                valor = simbolo.join([nome, self._texto(no.value)])
                self.atribuicoes.append({"nome": nome, "valor": valor})
        self.generic_visit(no)

    def visit_BinOp(self, no):
        texto = self._texto(no)
        if texto:
            self.operacoes.append(texto)
        self.generic_visit(no)

    def visit_Compare(self, no):
        for i, op in enumerate(no.ops):
            esquerda = no.left if i == 0 else no.comparators[i - 1]
            direita = no.comparators[i]
            simbolo = COMPARACOES.get(type(op).__name__)
            if simbolo:
                self.comparacoes.append({
                    "esquerda": self._texto(esquerda),
                    "operador": simbolo,
                    "direita": self._texto(direita),
                })
        self.generic_visit(no)

    def visit_For(self, no):
        item = {"tipo": "for"}
        iteravel = no.iter
        repeticoes = None
        if isinstance(iteravel, ast.Call) and isinstance(iteravel.func, ast.Name) and iteravel.func.id == "range":
            valores = [self._numero(a) for a in iteravel.args]
            if all(isinstance(v, int) for v in valores):
                if len(valores) == 1:
                    repeticoes = max(0, valores[0])
                elif len(valores) == 2:
                    repeticoes = max(0, valores[1] - valores[0])
                elif len(valores) == 3 and valores[2] != 0:
                    repeticoes = len(range(valores[0], valores[1], valores[2]))
        elif isinstance(iteravel, (ast.List, ast.Tuple)):
            repeticoes = len(iteravel.elts)
        elif isinstance(iteravel, ast.Name):
            valor = self.constantes.get(iteravel.id)
            if isinstance(valor, (list, tuple, str, dict)):
                repeticoes = len(valor)
        if repeticoes is not None:
            item["repeticoes"] = repeticoes
        else:
            item["texto"] = self._texto(iteravel)
        self.lacos.append(item)
        self.dentroLaco += 1
        self.generic_visit(no)
        self.dentroLaco -= 1

    def visit_While(self, no):
        self.lacos.append({"tipo": "while", "texto": self._texto(no.test)})
        self.dentroLaco += 1
        self.generic_visit(no)
        self.dentroLaco -= 1

    def visit_If(self, no):
        self.dentroIf += 1
        self.generic_visit(no)
        self.dentroIf -= 1


def _unicos(lista):
    vistos = set()
    resultado = []
    for item in lista:
        chave = json.dumps(item, sort_keys=True, ensure_ascii=False)
        if chave in vistos:
            continue
        vistos.add(chave)
        resultado.append(item)
    return resultado


arvore = ast.parse(codigo)
analisador = Analisador()
analisador.visit(arvore)
resultado = json.dumps({
    "chamadas": sorted(set(analisador.chamadas)),
    "acessos": sorted(set(analisador.acessos)),
    "atribuicoes": _unicos(analisador.atribuicoes),
    "operacoes": sorted(set(analisador.operacoes)),
    "comparacoes": _unicos(analisador.comparacoes),
    "lacos": _unicos(analisador.lacos),
    "prints": _unicos(analisador.prints),
    "printsNoIf": _unicos(analisador.printsNoIf),
    "printsNoLaco": _unicos(analisador.printsNoLaco),
}, ensure_ascii=False)
resultado
`;
