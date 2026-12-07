import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults, validateParameters } from './../../wayfinder'
import auditReports from './audit-reports'
import repayments from './repayments'
import waitlist from './waitlist'
import profile937a89 from './profile'
import complaints from './complaints'
import monthlyFigures from './monthly-figures'
import academyBf9709 from './academy'
import statements from './statements'
import notices from './notices'
import wallet from './wallet'
import applications from './applications'
import campaigns from './campaigns'
import perks420116 from './perks'
/**
* @see \App\Http\Controllers\RoleHomeController::__invoke
* @see app/Http/Controllers/RoleHomeController.php:22
* @route '/business'
*/
export const home = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: home.url(options),
    method: 'get',
})

home.definition = {
    methods: ["get","head"],
    url: '/business',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\RoleHomeController::__invoke
* @see app/Http/Controllers/RoleHomeController.php:22
* @route '/business'
*/
home.url = (options?: RouteQueryOptions) => {
    return home.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\RoleHomeController::__invoke
* @see app/Http/Controllers/RoleHomeController.php:22
* @route '/business'
*/
home.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: home.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\RoleHomeController::__invoke
* @see app/Http/Controllers/RoleHomeController.php:22
* @route '/business'
*/
home.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: home.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\RoleHomeController::__invoke
* @see app/Http/Controllers/RoleHomeController.php:22
* @route '/business'
*/
const homeForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: home.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\RoleHomeController::__invoke
* @see app/Http/Controllers/RoleHomeController.php:22
* @route '/business'
*/
homeForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: home.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\RoleHomeController::__invoke
* @see app/Http/Controllers/RoleHomeController.php:22
* @route '/business'
*/
homeForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: home.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

home.form = homeForm

/**
* @see \App\Http\Controllers\BusinessHomeController::show
* @see app/Http/Controllers/BusinessHomeController.php:40
* @route '/business/{business}'
*/
export const show = (args: { business: string | number } | [business: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
})

show.definition = {
    methods: ["get","head"],
    url: '/business/{business}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\BusinessHomeController::show
* @see app/Http/Controllers/BusinessHomeController.php:40
* @route '/business/{business}'
*/
show.url = (args: { business: string | number } | [business: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { business: args }
    }

    if (Array.isArray(args)) {
        args = {
            business: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        business: args.business,
    }

    return show.definition.url
            .replace('{business}', parsedArgs.business.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\BusinessHomeController::show
* @see app/Http/Controllers/BusinessHomeController.php:40
* @route '/business/{business}'
*/
show.get = (args: { business: string | number } | [business: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\BusinessHomeController::show
* @see app/Http/Controllers/BusinessHomeController.php:40
* @route '/business/{business}'
*/
show.head = (args: { business: string | number } | [business: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: show.url(args, options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\BusinessHomeController::show
* @see app/Http/Controllers/BusinessHomeController.php:40
* @route '/business/{business}'
*/
const showForm = (args: { business: string | number } | [business: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: show.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\BusinessHomeController::show
* @see app/Http/Controllers/BusinessHomeController.php:40
* @route '/business/{business}'
*/
showForm.get = (args: { business: string | number } | [business: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: show.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\BusinessHomeController::show
* @see app/Http/Controllers/BusinessHomeController.php:40
* @route '/business/{business}'
*/
showForm.head = (args: { business: string | number } | [business: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: show.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

show.form = showForm

/**
* @see \App\Http\Controllers\BusinessHomeController::reports
* @see app/Http/Controllers/BusinessHomeController.php:67
* @route '/business/{business}/reports'
*/
export const reports = (args: { business: string | number } | [business: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: reports.url(args, options),
    method: 'get',
})

reports.definition = {
    methods: ["get","head"],
    url: '/business/{business}/reports',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\BusinessHomeController::reports
* @see app/Http/Controllers/BusinessHomeController.php:67
* @route '/business/{business}/reports'
*/
reports.url = (args: { business: string | number } | [business: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { business: args }
    }

    if (Array.isArray(args)) {
        args = {
            business: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        business: args.business,
    }

    return reports.definition.url
            .replace('{business}', parsedArgs.business.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\BusinessHomeController::reports
* @see app/Http/Controllers/BusinessHomeController.php:67
* @route '/business/{business}/reports'
*/
reports.get = (args: { business: string | number } | [business: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: reports.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\BusinessHomeController::reports
* @see app/Http/Controllers/BusinessHomeController.php:67
* @route '/business/{business}/reports'
*/
reports.head = (args: { business: string | number } | [business: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: reports.url(args, options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\BusinessHomeController::reports
* @see app/Http/Controllers/BusinessHomeController.php:67
* @route '/business/{business}/reports'
*/
const reportsForm = (args: { business: string | number } | [business: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: reports.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\BusinessHomeController::reports
* @see app/Http/Controllers/BusinessHomeController.php:67
* @route '/business/{business}/reports'
*/
reportsForm.get = (args: { business: string | number } | [business: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: reports.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\BusinessHomeController::reports
* @see app/Http/Controllers/BusinessHomeController.php:67
* @route '/business/{business}/reports'
*/
reportsForm.head = (args: { business: string | number } | [business: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: reports.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

reports.form = reportsForm

/**
* @see \App\Http\Controllers\BusinessHomeController::readiness
* @see app/Http/Controllers/BusinessHomeController.php:74
* @route '/business/{business}/readiness'
*/
export const readiness = (args: { business: string | number } | [business: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: readiness.url(args, options),
    method: 'get',
})

readiness.definition = {
    methods: ["get","head"],
    url: '/business/{business}/readiness',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\BusinessHomeController::readiness
* @see app/Http/Controllers/BusinessHomeController.php:74
* @route '/business/{business}/readiness'
*/
readiness.url = (args: { business: string | number } | [business: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { business: args }
    }

    if (Array.isArray(args)) {
        args = {
            business: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        business: args.business,
    }

    return readiness.definition.url
            .replace('{business}', parsedArgs.business.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\BusinessHomeController::readiness
* @see app/Http/Controllers/BusinessHomeController.php:74
* @route '/business/{business}/readiness'
*/
readiness.get = (args: { business: string | number } | [business: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: readiness.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\BusinessHomeController::readiness
* @see app/Http/Controllers/BusinessHomeController.php:74
* @route '/business/{business}/readiness'
*/
readiness.head = (args: { business: string | number } | [business: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: readiness.url(args, options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\BusinessHomeController::readiness
* @see app/Http/Controllers/BusinessHomeController.php:74
* @route '/business/{business}/readiness'
*/
const readinessForm = (args: { business: string | number } | [business: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: readiness.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\BusinessHomeController::readiness
* @see app/Http/Controllers/BusinessHomeController.php:74
* @route '/business/{business}/readiness'
*/
readinessForm.get = (args: { business: string | number } | [business: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: readiness.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\BusinessHomeController::readiness
* @see app/Http/Controllers/BusinessHomeController.php:74
* @route '/business/{business}/readiness'
*/
readinessForm.head = (args: { business: string | number } | [business: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: readiness.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

readiness.form = readinessForm

/**
* @see \App\Http\Controllers\BusinessHomeController::market
* @see app/Http/Controllers/BusinessHomeController.php:81
* @route '/business/{business}/market'
*/
export const market = (args: { business: string | number } | [business: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: market.url(args, options),
    method: 'get',
})

market.definition = {
    methods: ["get","head"],
    url: '/business/{business}/market',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\BusinessHomeController::market
* @see app/Http/Controllers/BusinessHomeController.php:81
* @route '/business/{business}/market'
*/
market.url = (args: { business: string | number } | [business: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { business: args }
    }

    if (Array.isArray(args)) {
        args = {
            business: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        business: args.business,
    }

    return market.definition.url
            .replace('{business}', parsedArgs.business.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\BusinessHomeController::market
* @see app/Http/Controllers/BusinessHomeController.php:81
* @route '/business/{business}/market'
*/
market.get = (args: { business: string | number } | [business: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: market.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\BusinessHomeController::market
* @see app/Http/Controllers/BusinessHomeController.php:81
* @route '/business/{business}/market'
*/
market.head = (args: { business: string | number } | [business: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: market.url(args, options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\BusinessHomeController::market
* @see app/Http/Controllers/BusinessHomeController.php:81
* @route '/business/{business}/market'
*/
const marketForm = (args: { business: string | number } | [business: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: market.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\BusinessHomeController::market
* @see app/Http/Controllers/BusinessHomeController.php:81
* @route '/business/{business}/market'
*/
marketForm.get = (args: { business: string | number } | [business: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: market.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\BusinessHomeController::market
* @see app/Http/Controllers/BusinessHomeController.php:81
* @route '/business/{business}/market'
*/
marketForm.head = (args: { business: string | number } | [business: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: market.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

market.form = marketForm

/**
* @see \App\Http\Controllers\BusinessHomeController::profile
* @see app/Http/Controllers/BusinessHomeController.php:92
* @route '/business/{business}/profile/{section?}'
*/
export const profile = (args: { business: string | number, section?: string | number } | [business: string | number, section: string | number ], options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: profile.url(args, options),
    method: 'get',
})

profile.definition = {
    methods: ["get","head"],
    url: '/business/{business}/profile/{section?}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\BusinessHomeController::profile
* @see app/Http/Controllers/BusinessHomeController.php:92
* @route '/business/{business}/profile/{section?}'
*/
profile.url = (args: { business: string | number, section?: string | number } | [business: string | number, section: string | number ], options?: RouteQueryOptions) => {
    if (Array.isArray(args)) {
        args = {
            business: args[0],
            section: args[1],
        }
    }

    args = applyUrlDefaults(args)

    validateParameters(args, [
        "section",
    ])

    const parsedArgs = {
        business: args.business,
        section: args.section,
    }

    return profile.definition.url
            .replace('{business}', parsedArgs.business.toString())
            .replace('{section?}', parsedArgs.section?.toString() ?? '')
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\BusinessHomeController::profile
* @see app/Http/Controllers/BusinessHomeController.php:92
* @route '/business/{business}/profile/{section?}'
*/
profile.get = (args: { business: string | number, section?: string | number } | [business: string | number, section: string | number ], options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: profile.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\BusinessHomeController::profile
* @see app/Http/Controllers/BusinessHomeController.php:92
* @route '/business/{business}/profile/{section?}'
*/
profile.head = (args: { business: string | number, section?: string | number } | [business: string | number, section: string | number ], options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: profile.url(args, options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\BusinessHomeController::profile
* @see app/Http/Controllers/BusinessHomeController.php:92
* @route '/business/{business}/profile/{section?}'
*/
const profileForm = (args: { business: string | number, section?: string | number } | [business: string | number, section: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: profile.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\BusinessHomeController::profile
* @see app/Http/Controllers/BusinessHomeController.php:92
* @route '/business/{business}/profile/{section?}'
*/
profileForm.get = (args: { business: string | number, section?: string | number } | [business: string | number, section: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: profile.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\BusinessHomeController::profile
* @see app/Http/Controllers/BusinessHomeController.php:92
* @route '/business/{business}/profile/{section?}'
*/
profileForm.head = (args: { business: string | number, section?: string | number } | [business: string | number, section: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: profile.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

profile.form = profileForm

/**
* @see \App\Http\Controllers\BusinessHomeController::rating
* @see app/Http/Controllers/BusinessHomeController.php:48
* @route '/business/{business}/rating'
*/
export const rating = (args: { business: string | number } | [business: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: rating.url(args, options),
    method: 'get',
})

rating.definition = {
    methods: ["get","head"],
    url: '/business/{business}/rating',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\BusinessHomeController::rating
* @see app/Http/Controllers/BusinessHomeController.php:48
* @route '/business/{business}/rating'
*/
rating.url = (args: { business: string | number } | [business: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { business: args }
    }

    if (Array.isArray(args)) {
        args = {
            business: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        business: args.business,
    }

    return rating.definition.url
            .replace('{business}', parsedArgs.business.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\BusinessHomeController::rating
* @see app/Http/Controllers/BusinessHomeController.php:48
* @route '/business/{business}/rating'
*/
rating.get = (args: { business: string | number } | [business: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: rating.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\BusinessHomeController::rating
* @see app/Http/Controllers/BusinessHomeController.php:48
* @route '/business/{business}/rating'
*/
rating.head = (args: { business: string | number } | [business: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: rating.url(args, options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\BusinessHomeController::rating
* @see app/Http/Controllers/BusinessHomeController.php:48
* @route '/business/{business}/rating'
*/
const ratingForm = (args: { business: string | number } | [business: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: rating.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\BusinessHomeController::rating
* @see app/Http/Controllers/BusinessHomeController.php:48
* @route '/business/{business}/rating'
*/
ratingForm.get = (args: { business: string | number } | [business: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: rating.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\BusinessHomeController::rating
* @see app/Http/Controllers/BusinessHomeController.php:48
* @route '/business/{business}/rating'
*/
ratingForm.head = (args: { business: string | number } | [business: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: rating.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

rating.form = ratingForm

/**
* @see \App\Http\Controllers\BusinessHomeController::auditPrep
* @see app/Http/Controllers/BusinessHomeController.php:56
* @route '/business/{business}/audit-prep'
*/
export const auditPrep = (args: { business: string | number } | [business: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: auditPrep.url(args, options),
    method: 'get',
})

auditPrep.definition = {
    methods: ["get","head"],
    url: '/business/{business}/audit-prep',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\BusinessHomeController::auditPrep
* @see app/Http/Controllers/BusinessHomeController.php:56
* @route '/business/{business}/audit-prep'
*/
auditPrep.url = (args: { business: string | number } | [business: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { business: args }
    }

    if (Array.isArray(args)) {
        args = {
            business: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        business: args.business,
    }

    return auditPrep.definition.url
            .replace('{business}', parsedArgs.business.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\BusinessHomeController::auditPrep
* @see app/Http/Controllers/BusinessHomeController.php:56
* @route '/business/{business}/audit-prep'
*/
auditPrep.get = (args: { business: string | number } | [business: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: auditPrep.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\BusinessHomeController::auditPrep
* @see app/Http/Controllers/BusinessHomeController.php:56
* @route '/business/{business}/audit-prep'
*/
auditPrep.head = (args: { business: string | number } | [business: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: auditPrep.url(args, options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\BusinessHomeController::auditPrep
* @see app/Http/Controllers/BusinessHomeController.php:56
* @route '/business/{business}/audit-prep'
*/
const auditPrepForm = (args: { business: string | number } | [business: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: auditPrep.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\BusinessHomeController::auditPrep
* @see app/Http/Controllers/BusinessHomeController.php:56
* @route '/business/{business}/audit-prep'
*/
auditPrepForm.get = (args: { business: string | number } | [business: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: auditPrep.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\BusinessHomeController::auditPrep
* @see app/Http/Controllers/BusinessHomeController.php:56
* @route '/business/{business}/audit-prep'
*/
auditPrepForm.head = (args: { business: string | number } | [business: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: auditPrep.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

auditPrep.form = auditPrepForm

/**
* @see \App\Http\Controllers\BusinessAcademyController::academy
* @see app/Http/Controllers/BusinessAcademyController.php:36
* @route '/business/{business}/academy'
*/
export const academy = (args: { business: string | number } | [business: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: academy.url(args, options),
    method: 'get',
})

academy.definition = {
    methods: ["get","head"],
    url: '/business/{business}/academy',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\BusinessAcademyController::academy
* @see app/Http/Controllers/BusinessAcademyController.php:36
* @route '/business/{business}/academy'
*/
academy.url = (args: { business: string | number } | [business: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { business: args }
    }

    if (Array.isArray(args)) {
        args = {
            business: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        business: args.business,
    }

    return academy.definition.url
            .replace('{business}', parsedArgs.business.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\BusinessAcademyController::academy
* @see app/Http/Controllers/BusinessAcademyController.php:36
* @route '/business/{business}/academy'
*/
academy.get = (args: { business: string | number } | [business: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: academy.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\BusinessAcademyController::academy
* @see app/Http/Controllers/BusinessAcademyController.php:36
* @route '/business/{business}/academy'
*/
academy.head = (args: { business: string | number } | [business: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: academy.url(args, options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\BusinessAcademyController::academy
* @see app/Http/Controllers/BusinessAcademyController.php:36
* @route '/business/{business}/academy'
*/
const academyForm = (args: { business: string | number } | [business: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: academy.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\BusinessAcademyController::academy
* @see app/Http/Controllers/BusinessAcademyController.php:36
* @route '/business/{business}/academy'
*/
academyForm.get = (args: { business: string | number } | [business: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: academy.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\BusinessAcademyController::academy
* @see app/Http/Controllers/BusinessAcademyController.php:36
* @route '/business/{business}/academy'
*/
academyForm.head = (args: { business: string | number } | [business: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: academy.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

academy.form = academyForm

/**
* @see \App\Http\Controllers\BusinessPerkCounterController::perks
* @see app/Http/Controllers/BusinessPerkCounterController.php:37
* @route '/business/{business}/perks'
*/
export const perks = (args: { business: string | number } | [business: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: perks.url(args, options),
    method: 'get',
})

perks.definition = {
    methods: ["get","head"],
    url: '/business/{business}/perks',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\BusinessPerkCounterController::perks
* @see app/Http/Controllers/BusinessPerkCounterController.php:37
* @route '/business/{business}/perks'
*/
perks.url = (args: { business: string | number } | [business: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { business: args }
    }

    if (Array.isArray(args)) {
        args = {
            business: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        business: args.business,
    }

    return perks.definition.url
            .replace('{business}', parsedArgs.business.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\BusinessPerkCounterController::perks
* @see app/Http/Controllers/BusinessPerkCounterController.php:37
* @route '/business/{business}/perks'
*/
perks.get = (args: { business: string | number } | [business: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: perks.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\BusinessPerkCounterController::perks
* @see app/Http/Controllers/BusinessPerkCounterController.php:37
* @route '/business/{business}/perks'
*/
perks.head = (args: { business: string | number } | [business: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: perks.url(args, options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\BusinessPerkCounterController::perks
* @see app/Http/Controllers/BusinessPerkCounterController.php:37
* @route '/business/{business}/perks'
*/
const perksForm = (args: { business: string | number } | [business: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: perks.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\BusinessPerkCounterController::perks
* @see app/Http/Controllers/BusinessPerkCounterController.php:37
* @route '/business/{business}/perks'
*/
perksForm.get = (args: { business: string | number } | [business: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: perks.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\BusinessPerkCounterController::perks
* @see app/Http/Controllers/BusinessPerkCounterController.php:37
* @route '/business/{business}/perks'
*/
perksForm.head = (args: { business: string | number } | [business: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: perks.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

perks.form = perksForm

const business = {
    auditReports: Object.assign(auditReports, auditReports),
    home: Object.assign(home, home),
    repayments: Object.assign(repayments, repayments),
    waitlist: Object.assign(waitlist, waitlist),
    show: Object.assign(show, show),
    reports: Object.assign(reports, reports),
    readiness: Object.assign(readiness, readiness),
    market: Object.assign(market, market),
    profile: Object.assign(profile, profile937a89),
    complaints: Object.assign(complaints, complaints),
    rating: Object.assign(rating, rating),
    auditPrep: Object.assign(auditPrep, auditPrep),
    monthlyFigures: Object.assign(monthlyFigures, monthlyFigures),
    academy: Object.assign(academy, academyBf9709),
    statements: Object.assign(statements, statements),
    notices: Object.assign(notices, notices),
    wallet: Object.assign(wallet, wallet),
    applications: Object.assign(applications, applications),
    campaigns: Object.assign(campaigns, campaigns),
    perks: Object.assign(perks, perks420116),
}

export default business