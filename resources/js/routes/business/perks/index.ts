import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../wayfinder'
import claims from './claims'
/**
* @see \App\Http\Controllers\BusinessPerkCounterController::guide
* @see app/Http/Controllers/BusinessPerkCounterController.php:69
* @route '/business/{business}/perks/guide'
*/
export const guide = (args: { business: string | number } | [business: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: guide.url(args, options),
    method: 'get',
})

guide.definition = {
    methods: ["get","head"],
    url: '/business/{business}/perks/guide',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\BusinessPerkCounterController::guide
* @see app/Http/Controllers/BusinessPerkCounterController.php:69
* @route '/business/{business}/perks/guide'
*/
guide.url = (args: { business: string | number } | [business: string | number ] | string | number, options?: RouteQueryOptions) => {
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

    return guide.definition.url
            .replace('{business}', parsedArgs.business.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\BusinessPerkCounterController::guide
* @see app/Http/Controllers/BusinessPerkCounterController.php:69
* @route '/business/{business}/perks/guide'
*/
guide.get = (args: { business: string | number } | [business: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: guide.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\BusinessPerkCounterController::guide
* @see app/Http/Controllers/BusinessPerkCounterController.php:69
* @route '/business/{business}/perks/guide'
*/
guide.head = (args: { business: string | number } | [business: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: guide.url(args, options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\BusinessPerkCounterController::guide
* @see app/Http/Controllers/BusinessPerkCounterController.php:69
* @route '/business/{business}/perks/guide'
*/
const guideForm = (args: { business: string | number } | [business: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: guide.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\BusinessPerkCounterController::guide
* @see app/Http/Controllers/BusinessPerkCounterController.php:69
* @route '/business/{business}/perks/guide'
*/
guideForm.get = (args: { business: string | number } | [business: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: guide.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\BusinessPerkCounterController::guide
* @see app/Http/Controllers/BusinessPerkCounterController.php:69
* @route '/business/{business}/perks/guide'
*/
guideForm.head = (args: { business: string | number } | [business: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: guide.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

guide.form = guideForm

/**
* @see \App\Http\Controllers\BusinessPerkCounterController::code
* @see app/Http/Controllers/BusinessPerkCounterController.php:74
* @route '/business/{business}/perks/locations/{site}/code'
*/
export const code = (args: { business: string | number, site: string | number } | [business: string | number, site: string | number ], options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: code.url(args, options),
    method: 'post',
})

code.definition = {
    methods: ["post"],
    url: '/business/{business}/perks/locations/{site}/code',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\BusinessPerkCounterController::code
* @see app/Http/Controllers/BusinessPerkCounterController.php:74
* @route '/business/{business}/perks/locations/{site}/code'
*/
code.url = (args: { business: string | number, site: string | number } | [business: string | number, site: string | number ], options?: RouteQueryOptions) => {
    if (Array.isArray(args)) {
        args = {
            business: args[0],
            site: args[1],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        business: args.business,
        site: args.site,
    }

    return code.definition.url
            .replace('{business}', parsedArgs.business.toString())
            .replace('{site}', parsedArgs.site.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\BusinessPerkCounterController::code
* @see app/Http/Controllers/BusinessPerkCounterController.php:74
* @route '/business/{business}/perks/locations/{site}/code'
*/
code.post = (args: { business: string | number, site: string | number } | [business: string | number, site: string | number ], options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: code.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\BusinessPerkCounterController::code
* @see app/Http/Controllers/BusinessPerkCounterController.php:74
* @route '/business/{business}/perks/locations/{site}/code'
*/
const codeForm = (args: { business: string | number, site: string | number } | [business: string | number, site: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: code.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\BusinessPerkCounterController::code
* @see app/Http/Controllers/BusinessPerkCounterController.php:74
* @route '/business/{business}/perks/locations/{site}/code'
*/
codeForm.post = (args: { business: string | number, site: string | number } | [business: string | number, site: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: code.url(args, options),
    method: 'post',
})

code.form = codeForm

const perks = {
    guide: Object.assign(guide, guide),
    code: Object.assign(code, code),
    claims: Object.assign(claims, claims),
}

export default perks