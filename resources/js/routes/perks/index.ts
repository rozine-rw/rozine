import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../wayfinder'
/**
* @see \App\Http\Controllers\InvestorPerkUseController::code
* @see app/Http/Controllers/InvestorPerkUseController.php:31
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
* @see app/Http/Controllers/InvestorPerkUseController.php:31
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
* @see app/Http/Controllers/InvestorPerkUseController.php:31
* @route '/perk/{token}'
*/
code.get = (args: { token: string | number } | [token: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: code.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\InvestorPerkUseController::code
* @see app/Http/Controllers/InvestorPerkUseController.php:31
* @route '/perk/{token}'
*/
code.head = (args: { token: string | number } | [token: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: code.url(args, options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\InvestorPerkUseController::code
* @see app/Http/Controllers/InvestorPerkUseController.php:31
* @route '/perk/{token}'
*/
const codeForm = (args: { token: string | number } | [token: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: code.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\InvestorPerkUseController::code
* @see app/Http/Controllers/InvestorPerkUseController.php:31
* @route '/perk/{token}'
*/
codeForm.get = (args: { token: string | number } | [token: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: code.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\InvestorPerkUseController::code
* @see app/Http/Controllers/InvestorPerkUseController.php:31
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

const perks = {
    code: Object.assign(code, code),
}

export default perks