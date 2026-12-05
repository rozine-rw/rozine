import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\BusinessInvestorPerkController::update
* @see app/Http/Controllers/BusinessInvestorPerkController.php:32
* @route '/business/{business}/applications/{application}/perk'
*/
export const update = (args: { business: string | number, application: string | number } | [business: string | number, application: string | number ], options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: update.url(args, options),
    method: 'put',
})

update.definition = {
    methods: ["put"],
    url: '/business/{business}/applications/{application}/perk',
} satisfies RouteDefinition<["put"]>

/**
* @see \App\Http\Controllers\BusinessInvestorPerkController::update
* @see app/Http/Controllers/BusinessInvestorPerkController.php:32
* @route '/business/{business}/applications/{application}/perk'
*/
update.url = (args: { business: string | number, application: string | number } | [business: string | number, application: string | number ], options?: RouteQueryOptions) => {
    if (Array.isArray(args)) {
        args = {
            business: args[0],
            application: args[1],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        business: args.business,
        application: args.application,
    }

    return update.definition.url
            .replace('{business}', parsedArgs.business.toString())
            .replace('{application}', parsedArgs.application.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\BusinessInvestorPerkController::update
* @see app/Http/Controllers/BusinessInvestorPerkController.php:32
* @route '/business/{business}/applications/{application}/perk'
*/
update.put = (args: { business: string | number, application: string | number } | [business: string | number, application: string | number ], options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: update.url(args, options),
    method: 'put',
})

/**
* @see \App\Http\Controllers\BusinessInvestorPerkController::update
* @see app/Http/Controllers/BusinessInvestorPerkController.php:32
* @route '/business/{business}/applications/{application}/perk'
*/
const updateForm = (args: { business: string | number, application: string | number } | [business: string | number, application: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: update.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PUT',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

/**
* @see \App\Http\Controllers\BusinessInvestorPerkController::update
* @see app/Http/Controllers/BusinessInvestorPerkController.php:32
* @route '/business/{business}/applications/{application}/perk'
*/
updateForm.put = (args: { business: string | number, application: string | number } | [business: string | number, application: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: update.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PUT',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

update.form = updateForm

/**
* @see \App\Http\Controllers\BusinessInvestorPerkController::destroy
* @see app/Http/Controllers/BusinessInvestorPerkController.php:40
* @route '/business/{business}/applications/{application}/perk'
*/
export const destroy = (args: { business: string | number, application: string | number } | [business: string | number, application: string | number ], options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

destroy.definition = {
    methods: ["delete"],
    url: '/business/{business}/applications/{application}/perk',
} satisfies RouteDefinition<["delete"]>

/**
* @see \App\Http\Controllers\BusinessInvestorPerkController::destroy
* @see app/Http/Controllers/BusinessInvestorPerkController.php:40
* @route '/business/{business}/applications/{application}/perk'
*/
destroy.url = (args: { business: string | number, application: string | number } | [business: string | number, application: string | number ], options?: RouteQueryOptions) => {
    if (Array.isArray(args)) {
        args = {
            business: args[0],
            application: args[1],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        business: args.business,
        application: args.application,
    }

    return destroy.definition.url
            .replace('{business}', parsedArgs.business.toString())
            .replace('{application}', parsedArgs.application.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\BusinessInvestorPerkController::destroy
* @see app/Http/Controllers/BusinessInvestorPerkController.php:40
* @route '/business/{business}/applications/{application}/perk'
*/
destroy.delete = (args: { business: string | number, application: string | number } | [business: string | number, application: string | number ], options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

/**
* @see \App\Http\Controllers\BusinessInvestorPerkController::destroy
* @see app/Http/Controllers/BusinessInvestorPerkController.php:40
* @route '/business/{business}/applications/{application}/perk'
*/
const destroyForm = (args: { business: string | number, application: string | number } | [business: string | number, application: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: destroy.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

/**
* @see \App\Http\Controllers\BusinessInvestorPerkController::destroy
* @see app/Http/Controllers/BusinessInvestorPerkController.php:40
* @route '/business/{business}/applications/{application}/perk'
*/
destroyForm.delete = (args: { business: string | number, application: string | number } | [business: string | number, application: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: destroy.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

destroy.form = destroyForm

const perk = {
    update: Object.assign(update, update),
    destroy: Object.assign(destroy, destroy),
}

export default perk