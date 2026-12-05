import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\BusinessPerkCounterController::show
* @see app/Http/Controllers/BusinessPerkCounterController.php:37
* @route '/business/{business}/perks'
*/
export const show = (args: { business: string | number } | [business: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
})

show.definition = {
    methods: ["get","head"],
    url: '/business/{business}/perks',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\BusinessPerkCounterController::show
* @see app/Http/Controllers/BusinessPerkCounterController.php:37
* @route '/business/{business}/perks'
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
* @see \App\Http\Controllers\BusinessPerkCounterController::show
* @see app/Http/Controllers/BusinessPerkCounterController.php:37
* @route '/business/{business}/perks'
*/
show.get = (args: { business: string | number } | [business: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\BusinessPerkCounterController::show
* @see app/Http/Controllers/BusinessPerkCounterController.php:37
* @route '/business/{business}/perks'
*/
show.head = (args: { business: string | number } | [business: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: show.url(args, options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\BusinessPerkCounterController::show
* @see app/Http/Controllers/BusinessPerkCounterController.php:37
* @route '/business/{business}/perks'
*/
const showForm = (args: { business: string | number } | [business: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: show.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\BusinessPerkCounterController::show
* @see app/Http/Controllers/BusinessPerkCounterController.php:37
* @route '/business/{business}/perks'
*/
showForm.get = (args: { business: string | number } | [business: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: show.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\BusinessPerkCounterController::show
* @see app/Http/Controllers/BusinessPerkCounterController.php:37
* @route '/business/{business}/perks'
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
* @see \App\Http\Controllers\BusinessPerkCounterController::guide
* @see app/Http/Controllers/BusinessPerkCounterController.php:61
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
* @see app/Http/Controllers/BusinessPerkCounterController.php:61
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
* @see app/Http/Controllers/BusinessPerkCounterController.php:61
* @route '/business/{business}/perks/guide'
*/
guide.get = (args: { business: string | number } | [business: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: guide.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\BusinessPerkCounterController::guide
* @see app/Http/Controllers/BusinessPerkCounterController.php:61
* @route '/business/{business}/perks/guide'
*/
guide.head = (args: { business: string | number } | [business: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: guide.url(args, options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\BusinessPerkCounterController::guide
* @see app/Http/Controllers/BusinessPerkCounterController.php:61
* @route '/business/{business}/perks/guide'
*/
const guideForm = (args: { business: string | number } | [business: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: guide.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\BusinessPerkCounterController::guide
* @see app/Http/Controllers/BusinessPerkCounterController.php:61
* @route '/business/{business}/perks/guide'
*/
guideForm.get = (args: { business: string | number } | [business: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: guide.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\BusinessPerkCounterController::guide
* @see app/Http/Controllers/BusinessPerkCounterController.php:61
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
* @see \App\Http\Controllers\BusinessPerkCounterController::replace
* @see app/Http/Controllers/BusinessPerkCounterController.php:66
* @route '/business/{business}/perks/locations/{site}/code'
*/
export const replace = (args: { business: string | number, site: string | number } | [business: string | number, site: string | number ], options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: replace.url(args, options),
    method: 'post',
})

replace.definition = {
    methods: ["post"],
    url: '/business/{business}/perks/locations/{site}/code',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\BusinessPerkCounterController::replace
* @see app/Http/Controllers/BusinessPerkCounterController.php:66
* @route '/business/{business}/perks/locations/{site}/code'
*/
replace.url = (args: { business: string | number, site: string | number } | [business: string | number, site: string | number ], options?: RouteQueryOptions) => {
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

    return replace.definition.url
            .replace('{business}', parsedArgs.business.toString())
            .replace('{site}', parsedArgs.site.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\BusinessPerkCounterController::replace
* @see app/Http/Controllers/BusinessPerkCounterController.php:66
* @route '/business/{business}/perks/locations/{site}/code'
*/
replace.post = (args: { business: string | number, site: string | number } | [business: string | number, site: string | number ], options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: replace.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\BusinessPerkCounterController::replace
* @see app/Http/Controllers/BusinessPerkCounterController.php:66
* @route '/business/{business}/perks/locations/{site}/code'
*/
const replaceForm = (args: { business: string | number, site: string | number } | [business: string | number, site: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: replace.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\BusinessPerkCounterController::replace
* @see app/Http/Controllers/BusinessPerkCounterController.php:66
* @route '/business/{business}/perks/locations/{site}/code'
*/
replaceForm.post = (args: { business: string | number, site: string | number } | [business: string | number, site: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: replace.url(args, options),
    method: 'post',
})

replace.form = replaceForm

/**
* @see \App\Http\Controllers\BusinessPerkCounterController::answer
* @see app/Http/Controllers/BusinessPerkCounterController.php:51
* @route '/business/{business}/perks/claims/{claim}/answer'
*/
export const answer = (args: { business: string | number, claim: string | number } | [business: string | number, claim: string | number ], options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: answer.url(args, options),
    method: 'post',
})

answer.definition = {
    methods: ["post"],
    url: '/business/{business}/perks/claims/{claim}/answer',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\BusinessPerkCounterController::answer
* @see app/Http/Controllers/BusinessPerkCounterController.php:51
* @route '/business/{business}/perks/claims/{claim}/answer'
*/
answer.url = (args: { business: string | number, claim: string | number } | [business: string | number, claim: string | number ], options?: RouteQueryOptions) => {
    if (Array.isArray(args)) {
        args = {
            business: args[0],
            claim: args[1],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        business: args.business,
        claim: args.claim,
    }

    return answer.definition.url
            .replace('{business}', parsedArgs.business.toString())
            .replace('{claim}', parsedArgs.claim.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\BusinessPerkCounterController::answer
* @see app/Http/Controllers/BusinessPerkCounterController.php:51
* @route '/business/{business}/perks/claims/{claim}/answer'
*/
answer.post = (args: { business: string | number, claim: string | number } | [business: string | number, claim: string | number ], options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: answer.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\BusinessPerkCounterController::answer
* @see app/Http/Controllers/BusinessPerkCounterController.php:51
* @route '/business/{business}/perks/claims/{claim}/answer'
*/
const answerForm = (args: { business: string | number, claim: string | number } | [business: string | number, claim: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: answer.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\BusinessPerkCounterController::answer
* @see app/Http/Controllers/BusinessPerkCounterController.php:51
* @route '/business/{business}/perks/claims/{claim}/answer'
*/
answerForm.post = (args: { business: string | number, claim: string | number } | [business: string | number, claim: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: answer.url(args, options),
    method: 'post',
})

answer.form = answerForm

const BusinessPerkCounterController = { show, guide, replace, answer }

export default BusinessPerkCounterController