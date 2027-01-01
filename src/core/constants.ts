export const AppUrl = {
    signin : '/auth/signin',
    main : '/console/reservations'
} as const;

export const ConfigGroup = {
    RESERVATION_STATUS: "RESERVATION_STATUS",
    RESERVATION_TYPE: "RESERVATION_TYPE",
    RIDE_TYPE: "RIDE_TYPE",
    INVOICE_STATUS: "INVOICE_STATUS",
    MEDIA_GROUP: "MEDIA_GROUP",
    TDAC_STATUS: "TDAC_STATUS"
}

export const TaskDepartments = ['Reception', 'Restaurant', 'House Keeping', 'Green', 'Booking', 'Finance', 'Purchase', 'Management', 'Maintenance', 'Golf Cart', 'Pookie', 'Pickup'] as const;

export const TaskLocations = ['MIDA', 'KKC', 'HH'] as const;

export const TaskStatuses = ['OPEN', 'IN PROGRESS', 'DONE', 'INVALID'] as const;

// Finished tasks are never considered overdue.
export const TaskClosedStatuses = ['DONE', 'INVALID'] as const;

export const CADDY_ASSIGNMENT_DEFAULT_PRICES = {
    korea_caddy_morning_price: 700,
    korea_caddy_evening_price: 700,
    thai_caddy_price: 0,
    forecaddy_price: 0,
    m130_body_price: 700,
    m130_foot_price: 500,
    m300_body_price: 700,
    m300_foot_price: 500,
    m600_body_price: 700,
    m600_foot_price: 500,
    m730_body_price: 700,
    m730_foot_price: 500
} as const;

export const PrepaidPackageType = {
    NINETY_DAYS: "NINETY_DAYS",
    FOUNDER_PASS: "FOUNDER_PASS",
} as const;

export const CurrencyList = ['KWR', 'MMK', 'THB', 'USD'] as const;

export const CONSTANTS = {
    DEFAULT_CURRENCY: 'KWR'
} as const;

export const HttpStatusCode = {
    Ok : 200,
    Created : 201,
    NoContent : 204,
    BadRequest : 400,
    Unauthorized : 401,
    Forbidden : 403,
    NotFound : 404,
    ServerError : 500,
} as const;


export const SearchParams = {
    date: "date"
}


export const SelectList = {

    BILL_PAYMENT_TYPE: new Map<string, string>([
        ["DROPOFF","DROPOFF"],
        ["PICKUP","PICKUP"],
        ["NINETYDAYS","NINETY DAYS"],
        ["OTHER","OTHER"]
    ]),

    CURRENCY: new Map<string,string>(CurrencyList.map(cl => [cl, cl])),

    GENDER: new Map<string, string>([
        ["Unknown","Unknown"],
        ["Male","Male"],
        ["Female","Female"]
    ]),

    MONTH: new Map<string, string>([
        ["0","JAN"],
        ["1","FEB"],
        ["2","MAR"],
        ["3","APR"],
        ["4","MAY"],
        ["5","JUN"],
        ["6","JUL"],
        ["7","AUG"],
        ["8","SEP"],
        ["9","OCT"],
        ["10","NOV"],
        ["11","DEC"]
    ]),

    NO_OF_PLAYER: new Map<string, string>([
        ["1","1 Player"],
        ["2","2 Players"],
        ["3","3 Players"],
        ["4","4 Players"]
    ]),

    PAYMENT_MODE: new Map<string, string>([
        ["CASH","Cash"],
        ["BANK","Bank"],
        ["ONLINE","Online"],
        ["OTHER","Other"]
    ]),

    PACKAGE_PAYMENT_MODE: new Map<string, string>([
        ["CASH", "Cash"],
        ["BANK", "Bank"]
    ]),

    ROOM_PAYMENT_TYPE: new Map<string, string>([
        ["NORMAL","NORMAL"],
        ["DEPOSIT","DEPOSIT"]
    ]),

    PREPAID_PACKAGES: new Map<string,string>([
        ["NINETY_DAYS", "90 Days"],
        ["FOUNDER_PASS", "Founder Pass"]
    ]),

    PROMOTION_PACKAGES: new Map<string, string>([
        ["TWELVE_GUESTS", "12 Guests"],
        ["THIRTY_DAYS", "30 Days"]
    ]),

    RESERVATION_STATUS: new Map<string, string>([
        ["NEW", "NEW"],
        ["CFM", "CFM"],
        ["CIN", "CIN"],
        ["OUT", "OUT"],
        ["CCL", "CCL"],
        ["WTG", "WTG"],
    ]),

    RESERVATION_TYPE: new Map<string, string>([
        ["GENERAL", "General"],
        ["MEMBER", "Member"],
        ["TOUR", "Tour"]
    ]),

    TRANSPORTATION: new Map<string, string>([
        ["NOT_REQUIRED", "Not Required"],
        ["SHARED", "Shared"],
        ["PRIVATE", "Private"]
    ]),

    INVOICE_STATUS: new Map<string, string>([
        ["NOT_REQUIRED", "Not Required"],
        ["REQUIRED", "Required"],
        ["SENT", "Sent"]
    ]),

    TDAC_STATUS: new Map<string, string>([
        ["NOT_REQUIRED", "Not Required"],
        ["REQUIRED", "Required"],
        ["SENT", "Sent"]
    ])
} as const;

export const SelectListForm = {
    BILL_PAYMENT_TYPE: new Map<string,string>([
        ...SelectList.BILL_PAYMENT_TYPE.entries()
    ]),

    CURRENCY: new Map<string,string>([
        ["DEFAULT", "Choose"], 
        ...SelectList.CURRENCY.entries()
    ]),

    NO_OF_PLAYER: new Map<string,string>([
        ["0", "Choose"], 
        ...SelectList.NO_OF_PLAYER.entries()
    ]),

    GENDER: new Map<string,string>([
        ...SelectList.GENDER.entries()
    ]),

    PREPAID_PACKAGES: new Map<string,string>([
        ["DEFAULT", "Choose"], 
        ...SelectList.PREPAID_PACKAGES.entries()
    ]),

    PROMOTION_PACKAGES: new Map<string, string>([
        ["DEFAULT", "Choose"], 
        ...SelectList.PROMOTION_PACKAGES.entries()
    ]),

    RESERVATION_STATUS: new Map<string, string>([
        ...SelectList.RESERVATION_STATUS.entries()
    ]),

    RESERVATION_TYPE: new Map<string, string>([
        ...SelectList.RESERVATION_TYPE.entries()
    ]),

    ROOM_PAYMENT_TYPE: new Map<string,string>([
        ...SelectList.ROOM_PAYMENT_TYPE.entries()
    ]),

    TRANSPORTATION: new Map<string, string>([
        ["DEFAULT", "Choose"], 
        ...SelectList.TRANSPORTATION.entries()
    ]),

    TDAC_STATUS: new Map<string, string>([
        ...SelectList.TDAC_STATUS.entries()
    ]),
} as const;

export const SelectListSearch = {

    BILL_PAYMENT_TYPE: new Map<string,string>([
        ["DEFAULT", "Show All"], 
        ...SelectList.BILL_PAYMENT_TYPE.entries()
    ]),

    CURRENCY: new Map<string,string>([
        ["DEFAULT", "Show All"], 
        ...SelectList.CURRENCY.entries()
    ]),

    PREPAID_PACKAGES: new Map<string,string>([
        ["DEFAULT", "Show All"], 
        ...SelectList.PREPAID_PACKAGES.entries()
    ]),

    PROMOTION_PACKAGES: new Map<string, string>([
        ["DEFAULT", "Show All"], 
        ...SelectList.PROMOTION_PACKAGES.entries()
    ]),

    RESERVATION_STATUS: new Map<string, string>([
        ["DEFAULT", "Show All"], 
        ...SelectList.RESERVATION_STATUS.entries()
    ]),

    RESERVATION_TYPE: new Map<string, string>([
        ["DEFAULT", "Show All"], 
        ...SelectList.RESERVATION_TYPE.entries()
    ]),

    ROOM_PAYMENT_TYPE: new Map<string,string>([
        ["DEFAULT", "Choose"], 
        ...SelectList.ROOM_PAYMENT_TYPE.entries()
    ]),

    TRANSPORTATION: new Map<string, string>([
        ["DEFAULT", "Show All"], 
        ...SelectList.TRANSPORTATION.entries()
    ]),

    INVOICE_STATUS: new Map<string, string>([
        ["DEFAULT", "Show All"],
        ...SelectList.INVOICE_STATUS.entries()
    ]),

    TDAC_STATUS: new Map<string, string>([
        ["DEFAULT", "Show All"],
        ...SelectList.TDAC_STATUS.entries()
    ]),

    BAGGAGE_TRANSFER: new Map<string, string>([
        ["DEFAULT", "Show All"],
        ["NONE", "No Baggage Transfer"],
        ["MIDA", "MIDA"],
        ["KKC", "KKC"],
        ["HH", "HH"]
    ]),

    VISA_REQUIREMENT: new Map<string, string>([
        ["DEFAULT", "Show All"],
        ["REQUIRED", "Required"],
        ["NOT_REQUIRED", "Not Required"]
    ]),

    PACKAGE_PAYMENT_STATUS: new Map<string, string>([
        ["DEFAULT", "Show All"],
        ["Paid", "Paid"],
        ["Unpaid", "Unpaid"]
    ]),

    PACKAGE_STATUS: new Map<string, string>([
        ["DEFAULT", "Show All"],
        ["New", "New"],
        ["In Use", "In Use"],
        ["Finished", "Finished"]
    ])
} as const;

export const Theme = {
    Style: {
        text: "text-[#999999] dark:text-[#dddddd]",
        bg: "#000",
        dialogBg: "bg-[#dddddd] dark:bg-[#333333]",
        groupBg: "bg-[#dddddd] dark:bg-[#333333]",
        groupText: "text-[#666666] dark:text-[#dddddd]",
        tableBg: "bg-[#e6e6e6] dark:bg-black",
        tableHeadBg: "bg-[#cccccc] dark:bg-[#444444] ",
        tableHeadText: "text-[#666666] dark:text-[#cccccc]",
        tableHeadBorder: "border border-[#aaaaaa] dark:border-[#666666]",
        tableCellBg: "bg-[#e6e6e6] dark:bg-black",
        tableCellText: "text-[#555555] dark:text-[#aaaaaa]",
        tableCellBorder: "border-0 border-b-1 border-[#d0d0d0] border-b-[#c6c6c6] dark:border-0 dark:border-[#444444] dark:border-b-[#555555]",
        tableFooterBg: "",
        tableFooterText: ""
    },
    Color: {
        red: "#CC0000",
        green: "#008800",
        blue: "#000088"
    }
}