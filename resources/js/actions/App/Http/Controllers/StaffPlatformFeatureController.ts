import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\StaffPlatformFeatureController::update
* @see app/Http/Controllers/StaffPlatformFeatureController.php:27
* @route '/admin/app-control/features'
*/
export const update = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: update.url(options),
    method: 'post',
})

update.definition = {
    methods: ["post"],
    url: '/admin/app-control/features',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\StaffPlatformFeatureController::update
* @see app/Http/Controllers/StaffPlatformFeatureController.php:27
* @route '/admin/app-control/features'
*/
update.url = (options?: RouteQueryOptions) => {
    return update.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\StaffPlatformFeatureController::update
* @see app/Http/Controllers/StaffPlatformFeatureController.php:27
* @route '/admin/app-control/features'
*/
update.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: update.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\StaffPlatformFeatureController::update
* @see app/Http/Controllers/StaffPlatformFeatureController.php:27
* @route '/admin/app-control/features'
*/
const updateForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: update.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\StaffPlatformFeatureController::update
* @see app/Http/Controllers/StaffPlatformFeatureController.php:27
* @route '/admin/app-control/features'
*/
updateForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: update.url(options),
    method: 'post',
})

update.form = updateForm

const StaffPlatformFeatureController = { update }

export default StaffPlatformFeatureController