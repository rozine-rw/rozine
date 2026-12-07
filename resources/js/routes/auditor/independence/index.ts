import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\AuditorProfileController::declare
* @see app/Http/Controllers/AuditorProfileController.php:134
* @route '/auditor/independence/{business}'
*/
export const declare = (args: { business: string | number } | [business: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: declare.url(args, options),
    method: 'post',
})

declare.definition = {
    methods: ["post"],
    url: '/auditor/independence/{business}',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\AuditorProfileController::declare
* @see app/Http/Controllers/AuditorProfileController.php:134
* @route '/auditor/independence/{business}'
*/
declare.url = (args: { business: string | number } | [business: string | number ] | string | number, options?: RouteQueryOptions) => {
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

    return declare.definition.url
            .replace('{business}', parsedArgs.business.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\AuditorProfileController::declare
* @see app/Http/Controllers/AuditorProfileController.php:134
* @route '/auditor/independence/{business}'
*/
declare.post = (args: { business: string | number } | [business: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: declare.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\AuditorProfileController::declare
* @see app/Http/Controllers/AuditorProfileController.php:134
* @route '/auditor/independence/{business}'
*/
const declareForm = (args: { business: string | number } | [business: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: declare.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\AuditorProfileController::declare
* @see app/Http/Controllers/AuditorProfileController.php:134
* @route '/auditor/independence/{business}'
*/
declareForm.post = (args: { business: string | number } | [business: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: declare.url(args, options),
    method: 'post',
})

declare.form = declareForm

const independence = {
    declare: Object.assign(declare, declare),
}

export default independence