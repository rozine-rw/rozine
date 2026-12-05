import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\InvestorPerkUseController::code
* @see app/Http/Controllers/InvestorPerkUseController.php:35
* @route '/perk/{token}'
*/
export const code = (args: { token: string | number } | [token: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: code.url(args, options),
    method: 'get',
})

code.definition = {
    methods: ["get","head"],
    url: '/perk/{token}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\InvestorPerkUseController::code
* @see app/Http/Controllers/InvestorPerkUseController.php:35
* @route '/perk/{token}'
*/
code.url = (args: { token: string | number } | [token: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { token: args }
    }

    if (Array.isArray(args)) {
        args = {
            token: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        token: args.token,
    }

    return code.definition.url
            .replace('{token}', parsedArgs.token.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\InvestorPerkUseController::code
* @see app/Http/Controllers/InvestorPerkUseController.php:35
* @route '/perk/{token}'
*/
code.get = (args: { token: string | number } | [token: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: code.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\InvestorPerkUseController::code
* @see app/Http/Controllers/InvestorPerkUseController.php:35
* @route '/perk/{token}'
*/
code.head = (args: { token: string | number } | [token: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: code.url(args, options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\InvestorPerkUseController::code
* @see app/Http/Controllers/InvestorPerkUseController.php:35
* @route '/perk/{token}'
*/
const codeForm = (args: { token: string | number } | [token: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: code.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\InvestorPerkUseController::code
* @see app/Http/Controllers/InvestorPerkUseController.php:35
* @route '/perk/{token}'
*/
codeForm.get = (args: { token: string | number } | [token: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: code.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\InvestorPerkUseController::code
* @see app/Http/Controllers/InvestorPerkUseController.php:35
* @route '/perk/{token}'
*/
codeForm.head = (args: { token: string | number } | [token: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: code.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

code.form = codeForm

/**
* @see \App\Http\Controllers\InvestorPerkUseController::scanner
* @see app/Http/Controllers/InvestorPerkUseController.php:40
* @route '/investor/perks/scan'
*/
export const scanner = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: scanner.url(options),
    method: 'get',
})

scanner.definition = {
    methods: ["get","head"],
    url: '/investor/perks/scan',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\InvestorPerkUseController::scanner
* @see app/Http/Controllers/InvestorPerkUseController.php:40
* @route '/investor/perks/scan'
*/
scanner.url = (options?: RouteQueryOptions) => {
    return scanner.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\InvestorPerkUseController::scanner
* @see app/Http/Controllers/InvestorPerkUseController.php:40
* @route '/investor/perks/scan'
*/
scanner.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: scanner.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\InvestorPerkUseController::scanner
* @see app/Http/Controllers/InvestorPerkUseController.php:40
* @route '/investor/perks/scan'
*/
scanner.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: scanner.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\InvestorPerkUseController::scanner
* @see app/Http/Controllers/InvestorPerkUseController.php:40
* @route '/investor/perks/scan'
*/
const scannerForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: scanner.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\InvestorPerkUseController::scanner
* @see app/Http/Controllers/InvestorPerkUseController.php:40
* @route '/investor/perks/scan'
*/
scannerForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: scanner.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\InvestorPerkUseController::scanner
* @see app/Http/Controllers/InvestorPerkUseController.php:40
* @route '/investor/perks/scan'
*/
scannerForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: scanner.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

scanner.form = scannerForm

/**
* @see \App\Http\Controllers\InvestorPerkUseController::store
* @see app/Http/Controllers/InvestorPerkUseController.php:55
* @route '/investor/perks/uses'
*/
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/investor/perks/uses',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\InvestorPerkUseController::store
* @see app/Http/Controllers/InvestorPerkUseController.php:55
* @route '/investor/perks/uses'
*/
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\InvestorPerkUseController::store
* @see app/Http/Controllers/InvestorPerkUseController.php:55
* @route '/investor/perks/uses'
*/
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\InvestorPerkUseController::store
* @see app/Http/Controllers/InvestorPerkUseController.php:55
* @route '/investor/perks/uses'
*/
const storeForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\InvestorPerkUseController::store
* @see app/Http/Controllers/InvestorPerkUseController.php:55
* @route '/investor/perks/uses'
*/
storeForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
})

store.form = storeForm

/**
* @see \App\Http\Controllers\InvestorPerkUseController::show
* @see app/Http/Controllers/InvestorPerkUseController.php:72
* @route '/investor/perks/uses/{use}'
*/
export const show = (args: { use: string | number } | [use: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
})

show.definition = {
    methods: ["get","head"],
    url: '/investor/perks/uses/{use}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\InvestorPerkUseController::show
* @see app/Http/Controllers/InvestorPerkUseController.php:72
* @route '/investor/perks/uses/{use}'
*/
show.url = (args: { use: string | number } | [use: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { use: args }
    }

    if (Array.isArray(args)) {
        args = {
            use: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        use: args.use,
    }

    return show.definition.url
            .replace('{use}', parsedArgs.use.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\InvestorPerkUseController::show
* @see app/Http/Controllers/InvestorPerkUseController.php:72
* @route '/investor/perks/uses/{use}'
*/
show.get = (args: { use: string | number } | [use: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\InvestorPerkUseController::show
* @see app/Http/Controllers/InvestorPerkUseController.php:72
* @route '/investor/perks/uses/{use}'
*/
show.head = (args: { use: string | number } | [use: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: show.url(args, options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\InvestorPerkUseController::show
* @see app/Http/Controllers/InvestorPerkUseController.php:72
* @route '/investor/perks/uses/{use}'
*/
const showForm = (args: { use: string | number } | [use: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: show.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\InvestorPerkUseController::show
* @see app/Http/Controllers/InvestorPerkUseController.php:72
* @route '/investor/perks/uses/{use}'
*/
showForm.get = (args: { use: string | number } | [use: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: show.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\InvestorPerkUseController::show
* @see app/Http/Controllers/InvestorPerkUseController.php:72
* @route '/investor/perks/uses/{use}'
*/
showForm.head = (args: { use: string | number } | [use: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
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
* @see \App\Http\Controllers\InvestorPerkUseController::apply
* @see app/Http/Controllers/InvestorPerkUseController.php:77
* @route '/investor/perks/uses/{use}/applied'
*/
export const apply = (args: { use: string | number } | [use: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: apply.url(args, options),
    method: 'post',
})

apply.definition = {
    methods: ["post"],
    url: '/investor/perks/uses/{use}/applied',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\InvestorPerkUseController::apply
* @see app/Http/Controllers/InvestorPerkUseController.php:77
* @route '/investor/perks/uses/{use}/applied'
*/
apply.url = (args: { use: string | number } | [use: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { use: args }
    }

    if (Array.isArray(args)) {
        args = {
            use: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        use: args.use,
    }

    return apply.definition.url
            .replace('{use}', parsedArgs.use.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\InvestorPerkUseController::apply
* @see app/Http/Controllers/InvestorPerkUseController.php:77
* @route '/investor/perks/uses/{use}/applied'
*/
apply.post = (args: { use: string | number } | [use: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: apply.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\InvestorPerkUseController::apply
* @see app/Http/Controllers/InvestorPerkUseController.php:77
* @route '/investor/perks/uses/{use}/applied'
*/
const applyForm = (args: { use: string | number } | [use: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: apply.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\InvestorPerkUseController::apply
* @see app/Http/Controllers/InvestorPerkUseController.php:77
* @route '/investor/perks/uses/{use}/applied'
*/
applyForm.post = (args: { use: string | number } | [use: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: apply.url(args, options),
    method: 'post',
})

apply.form = applyForm

/**
* @see \App\Http\Controllers\InvestorPerkUseController::claim
* @see app/Http/Controllers/InvestorPerkUseController.php:88
* @route '/investor/perks/uses/{use}/claim'
*/
export const claim = (args: { use: string | number } | [use: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: claim.url(args, options),
    method: 'post',
})

claim.definition = {
    methods: ["post"],
    url: '/investor/perks/uses/{use}/claim',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\InvestorPerkUseController::claim
* @see app/Http/Controllers/InvestorPerkUseController.php:88
* @route '/investor/perks/uses/{use}/claim'
*/
claim.url = (args: { use: string | number } | [use: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { use: args }
    }

    if (Array.isArray(args)) {
        args = {
            use: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        use: args.use,
    }

    return claim.definition.url
            .replace('{use}', parsedArgs.use.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\InvestorPerkUseController::claim
* @see app/Http/Controllers/InvestorPerkUseController.php:88
* @route '/investor/perks/uses/{use}/claim'
*/
claim.post = (args: { use: string | number } | [use: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: claim.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\InvestorPerkUseController::claim
* @see app/Http/Controllers/InvestorPerkUseController.php:88
* @route '/investor/perks/uses/{use}/claim'
*/
const claimForm = (args: { use: string | number } | [use: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: claim.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\InvestorPerkUseController::claim
* @see app/Http/Controllers/InvestorPerkUseController.php:88
* @route '/investor/perks/uses/{use}/claim'
*/
claimForm.post = (args: { use: string | number } | [use: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: claim.url(args, options),
    method: 'post',
})

claim.form = claimForm

const InvestorPerkUseController = { code, scanner, store, show, apply, claim }

export default InvestorPerkUseController