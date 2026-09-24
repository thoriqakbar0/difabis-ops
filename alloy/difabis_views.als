module difabis_views

open difabis_menu

// View and navigation model for Difabis Ops. The catalog's 36 printed items
// are owned by difabis_menu.als; existing order/payment transitions are in
// Quint. Refund and dispute are screen permissions here, not money movements.
// This model checks what each role may see and invoke, and which order facts
// the cashier and kitchen views must display.

abstract sig Role {}
one sig Owner, Admin, ShiftLead, Cashier, Barista, Pendamping,
        Partner extends Role {}

abstract sig View {}
one sig OwnerDashboard, AdminConsole, ShiftDesk, ShiftOverview,
        PendampingDashboard, PartnerDashboard, MenuPicker, CurrentOrder,
        OrderList, OrderEditor, KitchenQueue, MenuCatalog, MenuEditor, StaffDirectory,
        Schedule, PaymentDesk, Reconciliation, CafePerformance,
        CafeForecast, RefundDesk, DisputeDesk extends View {}

abstract sig Capability {}
one sig ManageMenu, ManageStaff, ScheduleStaff, StartShift, CloseShift,
        PickOrder, ChangeOrder, CancelOrder, RecordPayment, MarkReady,
        CompleteOrder, SetSoldOut, ReadStaff, ReadShift,
        ReadAggregateReport, ReadFinancialReport, ReadForecast,
        RequestRefund, ApproveRefund, FileDispute, ResolveDispute
        extends Capability {}

abstract sig CommunicationMode {}
one sig Standard, VisualText extends CommunicationMode {}

abstract sig MenuState {}
one sig MenuClosed, MenuOpen extends MenuState {}

abstract sig ServiceMode {}
one sig DineIn, Takeaway extends ServiceMode {}

abstract sig PaymentMethod {}
one sig CashPayment, QRISEDC extends PaymentMethod {}

abstract sig PaymentState {}
one sig AwaitingPayment, PaymentRecorded, PaymentRefunded extends PaymentState {}

abstract sig OrderState {}
one sig Preparing, ReadyForPickup, Completed, Cancelled extends OrderState {}

abstract sig Quantity {}
one sig OnePortion, TwoPortions, MorePortions extends Quantity {}

abstract sig Badge {}
one sig HotBadge, ColdBadge, TakeawayBadge, TwoCupsBadge,
        MultipleCupsBadge extends Badge {}

abstract sig InputField {}
one sig MenuSearchInput, CategoryFilterInput, PlasticNumberInput,
        TemperatureInput, SugarInput, FulfillmentInput,
        PaymentMethodInput, EDCReferenceInput, OpeningCashInput,
        ClosingCashInput, EDCBatchInput, RefundReasonInput,
        DisputeReasonInput extends InputField {}

sig Organization {}

sig User {
  role: one Role,
  organization: lone Organization,
  active: one Availability
}

// OrderRef and LineRef are read-only view projections, not a second order
// ledger. Real order changes and cash amounts remain in the order model.
sig OrderNumber {}
sig PlasticMarker {}
sig OrderRef {
  number: one OrderNumber,
  marker: one PlasticMarker,
  serviceMode: one ServiceMode,
  paymentMethod: one PaymentMethod,
  paymentState: one PaymentState,
  orderState: one OrderState
}
sig LineRef {
  order: one OrderRef,
  menuItem: one MenuItem,
  temperature: one Temperature,
  sugar: one SugarLevel,
  fulfillment: one ServiceMode,
  quantity: one Quantity,
  displayedBasePrice: one ListedPrice
}

sig Session {
  user: one User,
  var currentView: one View,
  var topMenu: one MenuState,
  var communication: one CommunicationMode,
  var selectedMenuItem: lone MenuItem,
  var selectedOrder: lone OrderRef,
  var lastAction: lone Capability
}

var sig SignedIn in Session {}

fact ViewReferences {
  all disj a, b: Session | a.user != b.user
  all disj a, b: OrderRef | a.number != b.number
  all o: OrderRef | some l: LineRef | l.order = o
  all l: LineRef | l.temperature != NotApplicableTemperature implies
    some v: Variant | v.item = l.menuItem and
      v.temperature = l.temperature
  all l: LineRef | l.displayedBasePrice = l.menuItem.listedPrice
  all l: LineRef | (l.menuItem.sugarPolicy = ChooseSugar) iff
    (l.sugar != NotApplicableSugar)
  all u: User | u.role = Partner implies some u.organization
}

fun home[r: Role]: one View {
  r = Owner => OwnerDashboard else
  r = Admin => AdminConsole else
  r = ShiftLead => ShiftDesk else
  r = Cashier => MenuPicker else
  r = Barista => KitchenQueue else
  r = Pendamping => PendampingDashboard else PartnerDashboard
}

fun visible[r: Role]: set View {
  r = Owner =>
    OwnerDashboard + ShiftOverview + OrderList + MenuCatalog + MenuEditor +
    StaffDirectory + Schedule + Reconciliation + CafePerformance + CafeForecast
  else r = Admin =>
    AdminConsole + ShiftOverview + OrderList + MenuCatalog + MenuEditor +
    StaffDirectory + Schedule + Reconciliation + CafePerformance + CafeForecast
  else r = ShiftLead =>
    ShiftDesk + ShiftOverview + MenuPicker + CurrentOrder + OrderList + OrderEditor +
    KitchenQueue + MenuCatalog + PaymentDesk + Reconciliation +
    CafePerformance + CafeForecast + RefundDesk + DisputeDesk
  else r = Cashier =>
    ShiftOverview + MenuPicker + CurrentOrder + OrderList + OrderEditor + PaymentDesk +
    RefundDesk + DisputeDesk
  else r = Barista => ShiftOverview + KitchenQueue
  else r = Pendamping =>
    PendampingDashboard + StaffDirectory + Schedule + ShiftOverview
  else PartnerDashboard + CafePerformance + CafeForecast
}

fun granted[r: Role]: set Capability {
  (r = Owner or r = Admin) =>
    ManageMenu + ManageStaff + ScheduleStaff + ReadStaff + ReadShift +
    ReadAggregateReport + ReadFinancialReport + ReadForecast
  else r = ShiftLead =>
    StartShift + CloseShift + PickOrder + ChangeOrder + CancelOrder +
    RecordPayment + MarkReady + CompleteOrder + SetSoldOut + ReadShift +
    ReadAggregateReport + ReadFinancialReport + ReadForecast +
    RequestRefund + ApproveRefund + FileDispute + ResolveDispute
  else r = Cashier =>
    PickOrder + ChangeOrder + CancelOrder + RecordPayment +
    CompleteOrder + ReadShift + RequestRefund + FileDispute
  else r = Barista => MarkReady + ReadShift
  else r = Pendamping => ReadStaff + ReadShift
  else ReadAggregateReport + ReadForecast
}

fun actionsAt[v: View]: set Capability {
  v = MenuEditor => ManageMenu else
  v = StaffDirectory => ManageStaff + ReadStaff else
  v = Schedule => ScheduleStaff else
  v = ShiftDesk => StartShift + CloseShift + ReadShift else
  v = ShiftOverview => ReadShift else
  v = MenuPicker => PickOrder else
  v = CurrentOrder => PickOrder + ChangeOrder + CancelOrder + CompleteOrder else
  v = OrderList => ChangeOrder + CancelOrder + CompleteOrder else
  v = OrderEditor => ChangeOrder else
  v = PaymentDesk => RecordPayment else
  v = KitchenQueue => MarkReady + ReadShift else
  v = MenuCatalog => SetSoldOut else
  v = Reconciliation => ReadFinancialReport else
  (v = CafePerformance or v = PartnerDashboard) => ReadAggregateReport else
  v = CafeForecast => ReadForecast else
  v = RefundDesk => RequestRefund + ApproveRefund else
  v = DisputeDesk => FileDispute + ResolveDispute else none
}

fun fieldsAt[v: View]: set InputField {
  v = MenuPicker => MenuSearchInput + CategoryFilterInput else
  v = CurrentOrder => PlasticNumberInput else
  v = OrderEditor => TemperatureInput + SugarInput + FulfillmentInput else
  v = PaymentDesk => PaymentMethodInput + EDCReferenceInput else
  v = ShiftDesk => OpeningCashInput + ClosingCashInput else
  v = Reconciliation => ClosingCashInput + EDCBatchInput else
  v = RefundDesk => RefundReasonInput else
  v = DisputeDesk => DisputeReasonInput else none
}

pred canInvoke[s: Session, c: Capability] {
  s in SignedIn
  s.user.active = Available
  s.currentView in visible[s.user.role]
  c in granted[s.user.role] & actionsAt[s.currentView]
  s.currentView = OrderEditor implies
    (some s.selectedOrder and
     s.selectedOrder.paymentState = AwaitingPayment and
     s.selectedOrder.orderState = Preparing)
}

// The top menu offers only authorized destinations. A mode change changes
// presentation, never authorization or the set of destinations.
fun topMenuItems[s: Session]: set View { visible[s.user.role] - OrderEditor }

fun badges[l: LineRef]: set Badge {
  (l.temperature = Hot => HotBadge else none) +
  (l.temperature = Cold => ColdBadge else none) +
  (l.fulfillment = Takeaway => TakeawayBadge else none) +
  (l.quantity = TwoPortions => TwoCupsBadge else none) +
  (l.quantity = MorePortions => MultipleCupsBadge else none)
}

pred init {
  no SignedIn
  all s: Session | {
    s.currentView = home[s.user.role]
    s.topMenu = MenuClosed
    s.communication = Standard
    no s.selectedMenuItem
    no s.selectedOrder
    no s.lastAction
  }
}

pred login[s: Session] {
  s not in SignedIn
  s.user.active = Available
  SignedIn' = SignedIn + s
  currentView' = currentView
  topMenu' = topMenu
  communication' = communication
  selectedMenuItem' = selectedMenuItem
  selectedOrder' = selectedOrder
  lastAction' = lastAction
}

pred logout[s: Session] {
  s in SignedIn
  SignedIn' = SignedIn - s
  currentView' = currentView ++ (s -> home[s.user.role])
  topMenu' = topMenu ++ (s -> MenuClosed)
  communication' = communication
  selectedMenuItem' = selectedMenuItem - (s -> MenuItem)
  selectedOrder' = selectedOrder - (s -> OrderRef)
  lastAction' = lastAction - (s -> Capability)
}

pred navigate[s: Session, v: View] {
  s in SignedIn
  s.user.active = Available
  v in topMenuItems[s]
  currentView' = currentView ++ (s -> v)
  topMenu' = topMenu ++ (s -> MenuClosed)
  selectedMenuItem' = selectedMenuItem - (s -> MenuItem)
  selectedOrder' = selectedOrder - (s -> OrderRef)
  lastAction' = lastAction - (s -> Capability)
  SignedIn' = SignedIn
  communication' = communication
}

pred toggleTopMenu[s: Session] {
  s in SignedIn
  topMenu' = topMenu ++ (s ->
    (s.topMenu = MenuOpen => MenuClosed else MenuOpen))
  SignedIn' = SignedIn
  currentView' = currentView
  communication' = communication
  selectedMenuItem' = selectedMenuItem
  selectedOrder' = selectedOrder
  lastAction' = lastAction
}

pred setCommunication[s: Session, mode: CommunicationMode] {
  s in SignedIn
  communication' = communication ++ (s -> mode)
  SignedIn' = SignedIn
  currentView' = currentView
  topMenu' = topMenu
  selectedMenuItem' = selectedMenuItem
  selectedOrder' = selectedOrder
  lastAction' = lastAction
}

pred selectMenuItem[s: Session, item: MenuItem] {
  s in SignedIn
  s.currentView = MenuPicker
  item.availability = Available
  selectedMenuItem' = selectedMenuItem ++ (s -> item)
  SignedIn' = SignedIn
  currentView' = currentView
  topMenu' = topMenu
  communication' = communication
  selectedOrder' = selectedOrder
  lastAction' = lastAction
}

pred selectOrder[s: Session, order: OrderRef] {
  s in SignedIn
  s.currentView in OrderList + KitchenQueue + CurrentOrder
  selectedOrder' = selectedOrder ++ (s -> order)
  SignedIn' = SignedIn
  currentView' = currentView
  topMenu' = topMenu
  communication' = communication
  selectedMenuItem' = selectedMenuItem
  lastAction' = lastAction
}

pred openOrderEditor[s: Session] {
  s in SignedIn
  s.currentView in OrderList + CurrentOrder
  OrderEditor in visible[s.user.role]
  some s.selectedOrder
  s.selectedOrder.paymentState = AwaitingPayment
  s.selectedOrder.orderState = Preparing
  currentView' = currentView ++ (s -> OrderEditor)
  topMenu' = topMenu ++ (s -> MenuClosed)
  SignedIn' = SignedIn
  communication' = communication
  selectedMenuItem' = selectedMenuItem
  selectedOrder' = selectedOrder
  lastAction' = lastAction - (s -> Capability)
}

pred invoke[s: Session, c: Capability] {
  canInvoke[s, c]
  lastAction' = lastAction ++ (s -> c)
  SignedIn' = SignedIn
  currentView' = currentView
  topMenu' = topMenu
  communication' = communication
  selectedMenuItem' = selectedMenuItem
  selectedOrder' = selectedOrder
}

pred stutter {
  SignedIn' = SignedIn
  currentView' = currentView
  topMenu' = topMenu
  communication' = communication
  selectedMenuItem' = selectedMenuItem
  selectedOrder' = selectedOrder
  lastAction' = lastAction
}

fact transitions {
  init
  always (
    (some s: Session | login[s] or logout[s] or toggleTopMenu[s] or
      (some m: CommunicationMode | setCommunication[s, m]) or
      (some v: View | navigate[s, v]) or
      (some i: MenuItem | selectMenuItem[s, i]) or
      (some o: OrderRef | selectOrder[s, o]) or
      openOrderEditor[s] or
      (some c: Capability | invoke[s, c]))
    or stutter
  )
}

assert authorizedSessions {
  always all s: SignedIn | s.user.active = Available and
    s.currentView in visible[s.user.role]
}

assert partnerOnlyAggregate {
  no (visible[Partner] &
    (OrderList + PaymentDesk + KitchenQueue + Reconciliation +
     StaffDirectory + RefundDesk + DisputeDesk))
  no (granted[Partner] &
    (RecordPayment + ReadFinancialReport + RequestRefund + FileDispute))
}

assert communicationDoesNotGrantAccess {
  always all s: Session |
    s.communication = VisualText implies
      topMenuItems[s] = visible[s.user.role] - OrderEditor
}

assert lastActionAuthorized {
  always all s: SignedIn | some s.lastAction implies
    s.lastAction in granted[s.user.role] & actionsAt[s.currentView]
}

assert operationalFieldsPresent {
  MenuSearchInput + CategoryFilterInput in fieldsAt[MenuPicker]
  PlasticNumberInput in fieldsAt[CurrentOrder]
  TemperatureInput + SugarInput + FulfillmentInput in fieldsAt[OrderEditor]
  PaymentMethodInput + EDCReferenceInput in fieldsAt[PaymentDesk]
  OpeningCashInput + ClosingCashInput in fieldsAt[ShiftDesk]
  ClosingCashInput + EDCBatchInput in fieldsAt[Reconciliation]
  RefundReasonInput in fieldsAt[RefundDesk]
  DisputeReasonInput in fieldsAt[DisputeDesk]
}

assert numberedOrdersAndMenu {
  all disj a, b: OrderRef | a.number != b.number
  all disj a, b: MenuItem | a.number != b.number
  all l: LineRef | one l.menuItem.number and one l.order.number and
    one l.order.marker
}

assert distinctQuantityBadges {
  all l: LineRef | {
    (l.quantity = TwoPortions) iff TwoCupsBadge in badges[l]
    (l.quantity = MorePortions) iff MultipleCupsBadge in badges[l]
    l.quantity = OnePortion implies
      no (badges[l] & (TwoCupsBadge + MultipleCupsBadge))
  }
}

assert editorRequiresUnpaidOrder {
  always all s: SignedIn |
    s.currentView = OrderEditor implies
      (some s.selectedOrder and
       s.selectedOrder.paymentState = AwaitingPayment and
       s.selectedOrder.orderState = Preparing)
}

assert takeawayBadgeFollowsLine {
  all l: LineRef |
    (TakeawayBadge in badges[l]) iff l.fulfillment = Takeaway
}

// Positive flows prevent vacuous access checks. Each is a bounded UI trace.
run cashierFlow {
  some s: Session | s.user.role = Cashier and (
    login[s] ; selectMenuItem[s, Americano] ;
    navigate[s, OrderList] ;
    (some o: OrderRef | selectOrder[s, o]) ;
    navigate[s, PaymentDesk] ; invoke[s, RecordPayment] ; always stutter)
} for 8 but exactly 36 MenuItem, exactly 1 Session,
    exactly 1 User, exactly 1 OrderRef, exactly 1 LineRef,
    1 Variant, 0 CartLine, 0 ModifierGroup, 0 ModifierChoice,
    8 Int, 8 steps expect 1

run kitchenAndShiftFlow {
  some s: Session | s.user.role = ShiftLead and (
    login[s] ; navigate[s, KitchenQueue] ; invoke[s, MarkReady] ;
    navigate[s, ShiftDesk] ; invoke[s, CloseShift] ; always stutter)
} for 8 but exactly 36 MenuItem, exactly 1 Session,
    exactly 1 User, 0 OrderRef, 0 LineRef,
    0 Variant, 0 CartLine, 0 ModifierGroup, 0 ModifierChoice,
    8 Int, 7 steps expect 1

run cashierRefundAndDisputeSurfaces {
  some s: Session | s.user.role = Cashier and (
    login[s] ; navigate[s, RefundDesk] ; invoke[s, RequestRefund] ;
    navigate[s, DisputeDesk] ; invoke[s, FileDispute] ; always stutter)
} for 8 but exactly 36 MenuItem, exactly 1 Session,
    exactly 1 User, 0 OrderRef, 0 LineRef,
    0 Variant, 0 CartLine, 0 ModifierGroup, 0 ModifierChoice,
    8 Int, 7 steps expect 1

run partnerAggregateAndVisualText {
  some s: Session | s.user.role = Partner and (
    login[s] ; navigate[s, CafePerformance] ;
    invoke[s, ReadAggregateReport] ;
    setCommunication[s, VisualText] ;
    navigate[s, CafeForecast] ; invoke[s, ReadForecast] ; always stutter)
} for 8 but exactly 36 MenuItem, exactly 1 Session,
    exactly 1 User, 0 OrderRef, 0 LineRef,
    0 Variant, 0 CartLine, 0 ModifierGroup, 0 ModifierChoice,
    8 Int, 8 steps expect 1

run numberedDoubleCupDisplay {
  some o: OrderRef, disj a, b: LineRef | {
    a.order = o
    b.order = o
    a.menuItem = Americano
    b.menuItem = KopiSusuAren
    b.quantity = TwoPortions
    TwoCupsBadge in badges[b]
    one o.number
    one o.marker
  }
} for 8 but exactly 36 MenuItem,
    exactly 1 OrderRef, exactly 2 LineRef, 2 Variant,
    0 CartLine, 0 ModifierGroup, 0 ModifierChoice,
    8 Int, 3 steps expect 1

run sameMenuDifferentCupDisplay {
  some o: OrderRef, disj first, second: LineRef | {
    first.order = o
    second.order = o
    first.menuItem = KopiSusuAren
    second.menuItem = KopiSusuAren
    first.temperature = Cold
    second.temperature = Hot
    first.sugar = RegularSugar
    second.sugar = LessSugar
    first.fulfillment = DineIn
    second.fulfillment = Takeaway
    TakeawayBadge not in badges[first]
    TakeawayBadge in badges[second]
  }
} for 8 but exactly 36 MenuItem,
    exactly 1 OrderRef, exactly 2 LineRef, 2 Variant,
    0 CartLine, 0 ModifierGroup, 0 ModifierChoice,
    8 Int, 3 steps expect 1

run cashierOpensOrderEditor {
  some s: Session, o: OrderRef | {
    s.user.role = Cashier
    o.paymentState = AwaitingPayment
    o.orderState = Preparing
    login[s] ; navigate[s, OrderList] ; selectOrder[s, o] ;
      openOrderEditor[s] ; invoke[s, ChangeOrder] ; always stutter
  }
} for 8 but exactly 36 MenuItem, exactly 1 Session,
    exactly 1 User, exactly 1 OrderRef, exactly 1 LineRef,
    1 Variant, 0 CartLine, 0 ModifierGroup, 0 ModifierChoice,
    8 Int, 8 steps expect 1

run paidOrderCannotOpenEditor {
  some s: Session, o: OrderRef | {
    s.user.role = Cashier
    o.paymentState = PaymentRecorded
    login[s] ; navigate[s, OrderList] ; selectOrder[s, o] ;
      openOrderEditor[s]
  }
} for 8 but exactly 36 MenuItem, exactly 1 Session,
    exactly 1 User, exactly 1 OrderRef, exactly 1 LineRef,
    1 Variant, 0 CartLine, 0 ModifierGroup, 0 ModifierChoice,
    8 Int, 6 steps expect 0

run cashierCannotApproveRefund {
  some s: Session | s.user.role = Cashier and (
    login[s] ; navigate[s, RefundDesk] ; invoke[s, ApproveRefund])
} for 8 but exactly 36 MenuItem, exactly 1 Session,
    exactly 1 User, 0 OrderRef, 0 LineRef,
    0 Variant, 0 CartLine, 0 ModifierGroup, 0 ModifierChoice,
    8 Int, 5 steps expect 0

check authorizedSessions for 8 but exactly 36 MenuItem,
  2 Session, 2 User, 2 OrderRef, 2 LineRef,
  2 Variant, 0 CartLine, 0 ModifierGroup, 0 ModifierChoice,
  8 Int, 10 steps expect 0

check partnerOnlyAggregate for 8 but exactly 36 MenuItem,
  2 Session, 2 User, 0 OrderRef, 0 LineRef,
  0 Variant, 0 CartLine, 0 ModifierGroup, 0 ModifierChoice,
  8 Int, 5 steps expect 0

check communicationDoesNotGrantAccess for 8 but exactly 36 MenuItem,
  2 Session, 2 User, 0 OrderRef, 0 LineRef,
  0 Variant, 0 CartLine, 0 ModifierGroup, 0 ModifierChoice,
  8 Int, 5 steps expect 0

check lastActionAuthorized for 8 but exactly 36 MenuItem,
  2 Session, 2 User, 0 OrderRef, 0 LineRef,
  0 Variant, 0 CartLine, 0 ModifierGroup, 0 ModifierChoice,
  8 Int, 8 steps expect 0

check operationalFieldsPresent for 8 but exactly 36 MenuItem,
  0 Session, 0 User, 0 OrderRef, 0 LineRef,
  0 Variant, 0 CartLine, 0 ModifierGroup, 0 ModifierChoice,
  8 Int, 3 steps expect 0

check numberedOrdersAndMenu for 8 but exactly 36 MenuItem,
  1 OrderRef, 1 LineRef, 1 Variant,
  0 CartLine, 0 ModifierGroup, 0 ModifierChoice,
  8 Int, 3 steps expect 0

check distinctQuantityBadges for 8 but exactly 36 MenuItem,
  1 OrderRef, 1 LineRef, 1 Variant,
  0 CartLine, 0 ModifierGroup, 0 ModifierChoice,
  8 Int, 3 steps expect 0

check editorRequiresUnpaidOrder for 8 but exactly 36 MenuItem,
  1 Session, 1 User, 1 OrderRef, 1 LineRef,
  1 Variant, 0 CartLine, 0 ModifierGroup, 0 ModifierChoice,
  8 Int, 8 steps expect 0

check takeawayBadgeFollowsLine for 8 but exactly 36 MenuItem,
  1 OrderRef, 2 LineRef, 2 Variant,
  0 CartLine, 0 ModifierGroup, 0 ModifierChoice,
  8 Int, 3 steps expect 0
