module difabis_menu

// Transcribed from the user-supplied Difabis menu image. The image fixes
// number, name, category, and listed price only. Variant rules, sugar policy,
// availability, and modifiers remain operational choices.
// Alloy owns catalog identities and relationships; Quint owns order transitions.

abstract sig Category {}
one sig Coffee, MilkEmpire, ArtisanTea, TeaAndSparkling, Foodies extends Category {}

abstract sig MenuNumber {}
one sig N01, N02, N03, N04, N05, N06, N07, N08, N09, N10, N11, N12, N13, N14, N15, N16, N17, N18, N19, N20, N21, N22, N23, N24, N25, N26, N27, N28, N29, N30, N31, N32, N33, N34, N35, N36 extends MenuNumber {}

abstract sig ListedPrice {}
one sig P5000, P13000, P15000, P16000, P18000, P20000, P25000 extends ListedPrice {}

abstract sig Temperature {}
one sig Hot, Cold, NotApplicableTemperature extends Temperature {}

abstract sig Availability {}
one sig Available, Unavailable extends Availability {}

abstract sig SugarPolicy {}
one sig ChooseSugar, NoSugarChoice extends SugarPolicy {}

abstract sig SugarLevel {}
one sig NoSugar, LessSugar, RegularSugar, ExtraSugar,
        NotApplicableSugar extends SugarLevel {}

abstract sig Fulfillment {}
one sig ServeHere, PackForTakeaway extends Fulfillment {}

abstract sig MenuItem {
  number: one MenuNumber,
  category: one Category,
  listedPrice: one ListedPrice,
  sugarPolicy: one SugarPolicy,
  availability: one Availability
}
one sig Americano, LongBlack, V60, Cappuccino, Butterscotch, CaramelMacchiato, CreamyTouchPoint, KopiSusuAren, VanillaLatte, HazelnutLatte, ChocoMotion, ChocoXPresso, ChocoTasty, RedVelvet, MatchaSilentGlow, MatchaXPresso, MatchaSBerry, MangoMint, JasmineOrchard, TropicalBlue, MagicTropical, LemonLycheeBerryTea, TropicalTea, TehTarik, BlackSparkling, PeachSparkling, LycheeSparkling, StrawberrySparkling, AirMineral, MixPlatter, FrenchFries, Dimsum, Wonton, TahuWalik, BowlKaraage, NasiBumbuHitam extends MenuItem {}

fact PrintedMenu {
  // Americano
  Americano.number = N01
  Americano.category = Coffee
  Americano.listedPrice = P13000
  // Long Black
  LongBlack.number = N02
  LongBlack.category = Coffee
  LongBlack.listedPrice = P13000
  // V60
  V60.number = N03
  V60.category = Coffee
  V60.listedPrice = P25000
  // Cappuccino
  Cappuccino.number = N04
  Cappuccino.category = Coffee
  Cappuccino.listedPrice = P15000
  // Butterscotch
  Butterscotch.number = N05
  Butterscotch.category = Coffee
  Butterscotch.listedPrice = P15000
  // Caramel Macchiato
  CaramelMacchiato.number = N06
  CaramelMacchiato.category = Coffee
  CaramelMacchiato.listedPrice = P15000
  // Creamy Touch Point
  CreamyTouchPoint.number = N07
  CreamyTouchPoint.category = Coffee
  CreamyTouchPoint.listedPrice = P15000
  // Kopi Susu Aren
  KopiSusuAren.number = N08
  KopiSusuAren.category = Coffee
  KopiSusuAren.listedPrice = P15000
  // Vanilla Latte
  VanillaLatte.number = N09
  VanillaLatte.category = Coffee
  VanillaLatte.listedPrice = P15000
  // Hazelnut Latte
  HazelnutLatte.number = N10
  HazelnutLatte.category = Coffee
  HazelnutLatte.listedPrice = P15000
  // Choco Motion
  ChocoMotion.number = N11
  ChocoMotion.category = MilkEmpire
  ChocoMotion.listedPrice = P18000
  // Choco X Presso
  ChocoXPresso.number = N12
  ChocoXPresso.category = MilkEmpire
  ChocoXPresso.listedPrice = P20000
  // Choco Tasty
  ChocoTasty.number = N13
  ChocoTasty.category = MilkEmpire
  ChocoTasty.listedPrice = P18000
  // Red Velvet
  RedVelvet.number = N14
  RedVelvet.category = MilkEmpire
  RedVelvet.listedPrice = P18000
  // Matcha Silent Glow
  MatchaSilentGlow.number = N15
  MatchaSilentGlow.category = MilkEmpire
  MatchaSilentGlow.listedPrice = P18000
  // Matcha X Presso
  MatchaXPresso.number = N16
  MatchaXPresso.category = MilkEmpire
  MatchaXPresso.listedPrice = P20000
  // Matcha S-Berry
  MatchaSBerry.number = N17
  MatchaSBerry.category = MilkEmpire
  MatchaSBerry.listedPrice = P18000
  // Mango Mint
  MangoMint.number = N18
  MangoMint.category = ArtisanTea
  MangoMint.listedPrice = P18000
  // Jasmine Orchard
  JasmineOrchard.number = N19
  JasmineOrchard.category = ArtisanTea
  JasmineOrchard.listedPrice = P18000
  // Tropical Blue
  TropicalBlue.number = N20
  TropicalBlue.category = ArtisanTea
  TropicalBlue.listedPrice = P18000
  // Magic Tropical
  MagicTropical.number = N21
  MagicTropical.category = ArtisanTea
  MagicTropical.listedPrice = P18000
  // Lemon / Lychee / Berry Tea
  LemonLycheeBerryTea.number = N22
  LemonLycheeBerryTea.category = TeaAndSparkling
  LemonLycheeBerryTea.listedPrice = P15000
  // Tropical Tea
  TropicalTea.number = N23
  TropicalTea.category = TeaAndSparkling
  TropicalTea.listedPrice = P16000
  // Teh Tarik
  TehTarik.number = N24
  TehTarik.category = TeaAndSparkling
  TehTarik.listedPrice = P15000
  // Black Sparkling
  BlackSparkling.number = N25
  BlackSparkling.category = TeaAndSparkling
  BlackSparkling.listedPrice = P16000
  // Peach Sparkling
  PeachSparkling.number = N26
  PeachSparkling.category = TeaAndSparkling
  PeachSparkling.listedPrice = P15000
  // Lychee Sparkling
  LycheeSparkling.number = N27
  LycheeSparkling.category = TeaAndSparkling
  LycheeSparkling.listedPrice = P15000
  // Strawberry Sparkling
  StrawberrySparkling.number = N28
  StrawberrySparkling.category = TeaAndSparkling
  StrawberrySparkling.listedPrice = P15000
  // Air Mineral
  AirMineral.number = N29
  AirMineral.category = TeaAndSparkling
  AirMineral.listedPrice = P5000
  // Mix Platter
  MixPlatter.number = N30
  MixPlatter.category = Foodies
  MixPlatter.listedPrice = P16000
  // French Fries
  FrenchFries.number = N31
  FrenchFries.category = Foodies
  FrenchFries.listedPrice = P15000
  // Dimsum
  Dimsum.number = N32
  Dimsum.category = Foodies
  Dimsum.listedPrice = P15000
  // Wonton
  Wonton.number = N33
  Wonton.category = Foodies
  Wonton.listedPrice = P18000
  // Tahu Walik
  TahuWalik.number = N34
  TahuWalik.category = Foodies
  TahuWalik.listedPrice = P15000
  // Bowl Karaage
  BowlKaraage.number = N35
  BowlKaraage.category = Foodies
  BowlKaraage.listedPrice = P18000
  // Nasi Bumbu Hitam
  NasiBumbuHitam.number = N36
  NasiBumbuHitam.category = Foodies
  NasiBumbuHitam.listedPrice = P18000
}

sig Variant {
  item: one MenuItem,
  temperature: one Temperature,
  availability: one Availability
}

// A group belongs to one item. Optional choices may add to its listed price.
sig ModifierGroup {
  item: one MenuItem,
  minChoices: one Int,
  maxChoices: one Int
}

sig ModifierChoice {
  group: one ModifierGroup,
  priceDeltaRupiah: one Int
}

// A cart line uses the current catalog. Accepted orders keep their own
// item, variant, modifier and unit-price snapshots in the order model.
sig CartLine {
  item: one MenuItem,
  variant: one Variant,
  sugar: one SugarLevel,
  fulfillment: one Fulfillment,
  choices: set ModifierChoice,
  quantity: one Int
}

// A line is one group of identical preparations. Two cups of the same menu
// with different options are distinct lines in the same cart.
sig Cart { lines: some CartLine }

fact CartLineOwnership {
  all line: CartLine | one cart: Cart | line in cart.lines
}

fact CatalogIntegrity {
  all disj a, b: MenuItem | a.number != b.number

  all disj a, b: Variant |
    a.item = b.item implies a.temperature != b.temperature
  all i: MenuItem |
    (some v: Variant | v.item = i and
      v.temperature = NotApplicableTemperature) implies
      (all v: Variant | v.item = i implies
        v.temperature = NotApplicableTemperature)

  all g: ModifierGroup | {
    g.minChoices >= 0
    g.maxChoices >= g.minChoices
    some c: ModifierChoice | c.group = g
    g.maxChoices <= #{ c: ModifierChoice | c.group = g }
  }
  all c: ModifierChoice | c.priceDeltaRupiah >= 0
}

pred isSellable[v: Variant] {
  v.item.availability = Available
  v.availability = Available
}

fact CartSelection {
  all line: CartLine | {
    line.quantity > 0
    line.variant.item = line.item
    isSellable[line.variant]
    (line.item.sugarPolicy = ChooseSugar) iff
      (line.sugar != NotApplicableSugar)
    all c: line.choices | c.group.item = line.item
    all g: ModifierGroup | g.item = line.item implies {
      #(line.choices & g.~group) >= g.minChoices
      #(line.choices & g.~group) <= g.maxChoices
    }
  }
}

// Exact monetary arithmetic belongs to the Quint order model. Alloy's
// bounded Int arithmetic can wrap, so this model checks relationships only.

// The printed menu has exactly these 36 items. This positive instance also
// exercises a selectable variant and cart line without asserting which item
// temperatures or sugar options the physical menu offers.
run showPrintedMenuAndCart {
  some CartLine
  some Variant
} for 8 but exactly 36 MenuItem, 2 Variant,
    1 ModifierGroup, 2 ModifierChoice, exactly 1 CartLine, 8 Int expect 1

run duplicateMenuNumber {
  some disj a, b: MenuItem | a.number = b.number
} for 8 but exactly 36 MenuItem, 8 Int expect 0

run soldOutVariantInCart {
  some line: CartLine | line.variant.availability = Unavailable
} for 8 but exactly 36 MenuItem, exactly 1 CartLine, 8 Int expect 0

run wrongItemModifierInCart {
  some line: CartLine, c: line.choices | c.group.item != line.item
} for 8 but exactly 36 MenuItem, exactly 1 CartLine,
    1 ModifierGroup, 1 ModifierChoice, 8 Int expect 0

run wrongItemVariantInCart {
  some line: CartLine | line.variant.item != line.item
} for 8 but exactly 36 MenuItem, exactly 1 CartLine, 8 Int expect 0

run mixedNonTemperatureVariant {
  some disj a, b: Variant |
    a.item = b.item and
    a.temperature = NotApplicableTemperature and b.temperature = Cold
} for 8 but exactly 36 MenuItem, exactly 2 Variant,
    8 Int expect 0

run sugarChoiceOnNonSugarItem {
  some line: CartLine |
    line.item.sugarPolicy = NoSugarChoice and
    line.sugar != NotApplicableSugar
} for 8 but exactly 36 MenuItem, exactly 1 CartLine, 8 Int expect 0

run sameMenuDifferentCups {
  some cart: Cart, disj first, second: cart.lines | {
    first.item = second.item
    first.variant.temperature = Cold
    second.variant.temperature = Hot
    first.sugar = RegularSugar
    second.sugar = LessSugar
    first.fulfillment = ServeHere
    second.fulfillment = PackForTakeaway
    first.quantity = 1
    second.quantity = 1
  }
} for 8 but exactly 36 MenuItem, exactly 2 Variant,
    exactly 2 CartLine, exactly 1 Cart, 8 Int expect 1
