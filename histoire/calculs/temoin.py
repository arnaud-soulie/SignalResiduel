# Calculs de la bible « Le témoin » (monde du relais). python3 temoin.py
import math
c=299792458.0; ly=9.4607e15; k=1.380649e-23; au=1.495978707e11
g=1.4; R=287.0; T=293.0
astar=math.sqrt(g*R*T)*(2/(g+1))**((g+1)/(2*(g-1)))   # débit critique par m2 de trou, en m/s
def tau(V,A,Cd=1.0): return V/(Cd*A*astar)
print("== 1. Brèche ==")
print(f"module 3 seul, 150 m3, trou 100 cm2 : tau = {tau(150,0.01):.0f} s (Cd=1), {tau(150,0.01,0.62):.0f} s (Cd=0.62)")
for p in (0.5,0.3):
    print(f"  pression a {p} atm apres {tau(150,0.01)*math.log(1/p):.0f} s (Cd=1)")
print(f"module 3 + moyeu ouverts, 400 m3, meme trou : tau = {tau(400,0.01):.0f} s ; apres 40 s : {math.exp(-40/tau(400,0.01)):.2f} atm")
print(f"si la soudure cede (ouverture 1 m2), 400 m3 : tau = {tau(400,1.0):.1f} s")
print(f"force sur un sas de 1 m2 a 1 atm : {101325/1000:.0f} kN : il ne s'ouvre pas contre la pression")
print("== 1b. Chronologie de la pression (rupture a 14 h 02 min 05, Cd=1) ==")
t_ferm=64   # 14 h 03 min 09
P_ferm=math.exp(-t_ferm/tau(400,0.01))
print(f"a la fermeture (64 s, sas ouvert, 400 m3) : {P_ferm:.2f} atm")
for lab,dt in (("14 h 04",51),("14 h 05",111),("14 h 06",171)):
    print(f"  module 3 ferme, {lab} : {P_ferm*math.exp(-dt/tau(150,0.01)):.2f} atm")
print(f"  0,3 atm atteint a 14 h 03 min 09 + {tau(150,0.01)*math.log(P_ferm/0.3):.0f} s")
print(f"sas laisse ouvert, sortie a 14 h 03 min 49 (104 s) : {math.exp(-104/tau(400,0.01)):.2f} atm")
print("== 2. Le choix des quarante secondes ==")
p=0.5; seuil=1/3
fermer=3; attendre=p*4+(1-p)*0
print(f"fermer a 14 h 03 min 09 : {fermer} morts certains (Aube, Iakov, Sun)")
print(f"attendre 40 s : si la soudure cede (p = {p}) le moyeu se vide, 4 morts (toi compris) ; si elle tient, Aube et Sun degagent Iakov et sortent : 0 mort")
print(f"  esperance en attendant : {attendre} morts < {fermer} ; mais probabilite de perdre le moyeu {p} > seuil du protocole {seuil:.2f} -> le protocole dit fermer")
pression=math.exp(-(64+40+10)/tau(400,0.01))
print(f"  s'ils sortent a 14 h 04 (114 s apres la rupture, sas ouvert, 400 m3) : pression {pression:.2f} atm, respirable")
print("  apres coup : la soudure a tenu. Attendre les aurait sauves tous les trois.")
print("== 3. Budget energie ==")
E=20.0; Pmax=3.5; rtg=0.6; vie=0.6; coeur=0.25; amas=0.2; n=12; rappel=1.5; t_rappel=0.4
mem=n*amas
print(f"memoire vive complete : {n} amas x {amas} kW = {mem:.1f} kW")
print(f"pertes de l'abri (isolant, emissivite effective 0.02, 50 m2, 293 K) : {0.02*5.670e-8*293**4*50:.0f} W -> vie 0,6 kW avec l'air")
avant=(vie+coeur+mem-rtg)*2
print(f"14 h 02 -> 16 h 02, tout garder en attendant le reveil de l'humain : {avant:.1f} kWh ; batterie utile a 14 h 02 : {E+avant:.1f} kWh, a 16 h 02 : {E} kWh")
fixe=(vie+coeur-rtg)*6; rap=15*rappel*t_rappel; emis=(1.0+0.5+0.1-rtg)*2
print(f"16 h 02 -> 22 h 02 : vie + coeur - generateur {fixe:.1f} kWh ; 15 rappels {rap:.1f} kWh ; emission apres 22 h 02 (1 kW, 2 h, vie reduite) {emis:.1f} kWh")
reste=E-fixe-rap-emis
print(f"reste pour la memoire : {reste:.1f} kWh sur 6 h = {reste/6:.2f} kW en moyenne = {reste/6/amas:.1f} amas sur {n}")
print(f"tout garder sans rien rappeler : {(vie+coeur+mem-rtg)*6+emis:.1f} kWh <= {E} : possible ; tout garder et 15 rappels : {(vie+coeur+mem-rtg)*6+rap+emis:.1f} kWh > {E} : impossible")
Mpic=Pmax+rtg-(vie+coeur+rappel)
print(f"pendant un rappel (batterie {Pmax} kW max) : memoire <= {Mpic:.2f} kW = {Mpic/amas:.1f} amas ; deux rappels a la fois : {vie+coeur+2*rappel-rtg:.2f} kW, il ne reste que {Pmax-(vie+coeur+2*rappel-rtg):.2f} kW = {(Pmax-(vie+coeur+2*rappel-rtg))/amas:.1f} amas")
print(f"un rappel a la fois, {t_rappel*60:.0f} min chacun -> {72/(t_rappel*60):.0f} par cycle de 72 min")
print(f"consolider : 8 kW > {Pmax} kW ; rechauffer un dormeur : 3 kW x 30 h = 90 kWh > {E} kWh")
print(f"apres la coupure : vie reduite 0,5 + coeur 0,1 = 0,6 kW = generateur isotopique {rtg} kW")
print("== 4. Liaisons ==")
def rate(P,Dt,Dr,f,Ts,d,eta=0.6):
    lam=c/f; G=lambda D: eta*(math.pi*D/lam)**2
    Pr=P*G(Dt)*G(Dr)*(lam/(4*math.pi*d))**2
    return Pr/(k*Ts*math.log(2))
r=rate(1e3,10,100,8e9,20,3.33*ly)
print(f"antenne de secours 10 m, 1 kW, 8 GHz -> relais 6 (3,33 al, 100 m, 20 K) : {r:.2f} bit/s (Shannon), {r/4:.2f} bit/s realiste")
print(f"rapport de 120 mots (~1 500 bits) : {1500/(r/4)/60:.0f} min ; dix cameras pendant 2 h (90 Go) : {90e9*8/(r/4)/3.156e7:.2e} ans")
print(f"Chaine : 12 relais sur 40 al -> {40/12:.2f} al ; Thule (7) -> relais 1 : {6*40/12:.1f} al, relais 12 : {5*40/12:.1f} al")
r_main=rate(1e5,100,100,8e9,20,3.33*ly)/4
r_saut=rate(1e5,100,100,8e9,20,6.67*ly)/4
print(f"liaison principale relais-relais (100 kW, 100 m - 100 m, 3,33 al) : {r_main:.0f} bit/s realiste ; sans Thule, 6 -> 8 a 6,67 al : {r_saut:.0f} bit/s (x{r_saut/r_main:.2f})")
print(f"remplacement de Thule depuis la colonie (16,7 al a 0,05 c) : {16.7/0.05:.0f} ans de vol")
print(f"force sur la porte a 0,73 atm, 1 m2 : {0.73*101.325:.0f} kN")
print(f"chaleur residuelle d'un reacteur de 100 kWt, 2 h apres l'arret (~1 %) : ~1 kW, evacuee par caloducs dans la glace")
print("== 5. Blocs de glace errants ==")
n_oum=0.1   # objets type 'Oumuamua (~100 m) par ua3 (ordre de grandeur publie : 0,1 a 0,2)
dens=n_oum*1e-3   # km : facteur 1e-3 (pente cumulee q ~ 3), hypothese
V=4/3*math.pi*1000**3
print(f"km : {dens:.0e} par ua3 (hypothese) -> {dens*V:.1e} dans un rayon de 1 000 ua ; plus proche voisin moyen ~ {0.554*dens**(-1/3):.0f} ua")
print(f"15 m de glace = {15*93:.0f} g/cm2, 6 m = {6*93:.0f} g/cm2 (atmosphere terrestre : 1 030)")
