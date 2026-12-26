"""Read the actual TeX phrases used by the renderer and check their semantics in finite models."""
from pathlib import Path
import itertools,random,re
home=Path(__file__).resolve().parent
bank=dict(l.split(' ',1) for l in (home/'equations.txt').read_text().splitlines() if l)
bank['unique']=''.join(bank['one'+s] for s in 'abcd')
bank['two']=bank['min2']+bank['min22']+bank['min23']
bank['quiz3']=bank['unique'].replace('P(y)','F(y)').replace('T(','L(')
def compile_tex(tex):
    src=re.sub(r'\\(?:bigl|bigr|,|;|quad)|[ |]','',tex).replace('[','(').replace(']',')')
    src=src.replace(r'\neg','!').replace(r'\ne','≠').replace(r'\exists','E').replace(r'\forall','A').replace(r'\to','>').replace(r'\land','&')
    tokens=list(reversed(src))
    def atom():
        c=tokens.pop()
        if c=='(':
            v=pred()
            assert tokens.pop()==')',tex
            return '('+v+')'
        if c=='!':return '(not '+atom()+')'
        if c in 'AE':
            key=tokens.pop()
            return ('all' if c=='A' else 'any')+'('+atom()+' for '+key+' in D)'
        if c in 'xyza':
            op=tokens.pop()
            assert op in '≠='
            return '('+c+('!=' if op=='≠' else '==')+tokens.pop()+')'
        assert c in 'MFPLT' and tokens.pop()=='(',src
        args=''
        while tokens[-1]!=')':args+=tokens.pop()
        tokens.pop()
        return '(('+args+') in '+c+')'
    def pred():
        x=atom()
        while tokens and tokens[-1]=='&':
            tokens.pop()
            x='('+x+' and '+atom()+')'
        if tokens and tokens[-1]=='>':
            tokens.pop()
            x='(not '+x+' or '+pred()+')'
        return x
    expr=pred()
    assert not tokens,(tex,tokens)
    return eval('lambda D,M,P,F,T,L,a=0'+(',y=0' if tex==bank['two'] else '')+': '+expr)
fun={key:compile_tex(bank[key]) for key in 'forall exists wrong1 wrong2 one each allshot exception self self2 unique two quiz3'.split()}
def check(D,M,P,F,T,L):
    A={k:v(D,M,P,F,T,L) for k,v in fun.items()}
    assert A['forall']==all((x,0) in L for x in M)
    assert A['exists']==any((x,0) in L for x in M)
    if len(M)!=len(D):assert not A['wrong1'] and A['wrong2']
    assert A['one']==any({(x,y) for y in F}<=L for x in M)
    assert A['each']==(F<={y for x,y in L if x in M})
    assert not A['one'] or A['each']
    assert A['allshot']==A['exception']==any(not ({(x,y) for y in F}&T) for x in M)
    assert A['self']==A['self2']==(not (T&L&set(itertools.product(M,P))))
    assert A['unique']==all(len({x for x in M if (x,y) in T})==1 for y in P)
    assert A['quiz3']==all(len({x for x in M if (x,y) in L})==1 for y in F)
    assert A['two']==(len({x for x in M if (x,0) in T})>=2)
    return A
def ps(D):
    return [set(c) for i in range(len(D)+1) for c in itertools.combinations(D,i)]
D=range(2)
R=ps(list(itertools.product(D,D)))
n=0
for M,P,T,L in itertools.product(ps(D),ps(D),R,R):
    for F in ps(P):
        check(D,M,P,F,T,L)
        n+=1
print('All',n,'two-object interpretations (F subset of P) passed.')
r=random.Random(320)
def subset(d):return {x for x in d if r.random()<.5}
D=range(6)
for _ in range(3000):
    M=subset(D);P=subset(D)
    check(D,M,P,subset(P),subset(itertools.product(D,D)),subset(itertools.product(D,D)))
print('3000 six-object interpretations passed.')
D=range(7)
M={0,1,2};P={3,4,5}
quiz=check(D,M,P,P,set(),{(0,3),(1,4),(2,5),(6,3)})
assert quiz['each'] and not quiz['one'] and quiz['quiz3']
print('Counterexample to converse and nonmember exception passed.')
