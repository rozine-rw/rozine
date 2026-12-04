import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\AuditorFlashVisitController::photo
* @see app/Http/Controllers/AuditorFlashVisitController.php:57
* @route '/admin/audit-assignments/{assignment}/visit/photos/{photo}'
*/
export const photo = (args: { assignment: string | number, photo: string | number } | [assignment: string | number, photo: string | number ], options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: photo.url(args, options),
    method: 'get',
})

photo.definition = {
    methods: ["get","head"],
    url: '/admin/audit-assignments/{assignment}/visit/photos/{photo}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\AuditorFlashVisitController::photo
* @see app/Http/Controllers/AuditorFlashVisitController.php:57
* @route '/admin/audit-assignments/{assignment}/visit/photos/{photo}'
*/
photo.url = (args: { assignment: string | number, photo: string | number } | [assignment: string | number, photo: string | number ], options?: RouteQueryOptions) => {
    if (Array.isArray(args)) {
        args = {
            assignment: args[0],
            photo: args[1],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        assignment: args.assignment,
        photo: args.photo,
    }

    return photo.definition.url
            .replace('{assignment}', parsedArgs.assignment.toString())
            .replace('{photo}', parsedArgs.photo.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\AuditorFlashVisitController::photo
* @see app/Http/Controllers/AuditorFlashVisitController.php:57
* @route '/admin/audit-assignments/{assignment}/visit/photos/{photo}'
*/
photo.get = (args: { assignment: string | number, photo: string | number } | [assignment: string | number, photo: string | number ], options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: photo.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\AuditorFlashVisitController::photo
* @see app/Http/Controllers/AuditorFlashVisitController.php:57
* @route '/admin/audit-assignments/{assignment}/visit/photos/{photo}'
*/
photo.head = (args: { assignment: string | number, photo: string | number } | [assignment: string | number, photo: string | number ], options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: photo.url(args, options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\AuditorFlashVisitController::photo
* @see app/Http/Controllers/AuditorFlashVisitController.php:57
* @route '/admin/audit-assignments/{assignment}/visit/photos/{photo}'
*/
const photoForm = (args: { assignment: string | number, photo: string | number } | [assignment: string | number, photo: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: photo.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\AuditorFlashVisitController::photo
* @see app/Http/Controllers/AuditorFlashVisitController.php:57
* @route '/admin/audit-assignments/{assignment}/visit/photos/{photo}'
*/
photoForm.get = (args: { assignment: string | number, photo: string | number } | [assignment: string | number, photo: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: photo.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\AuditorFlashVisitController::photo
* @see app/Http/Controllers/AuditorFlashVisitController.php:57
* @route '/admin/audit-assignments/{assignment}/visit/photos/{photo}'
*/
photoForm.head = (args: { assignment: string | number, photo: string | number } | [assignment: string | number, photo: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: photo.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

photo.form = photoForm

const visit = {
    photo: Object.assign(photo, photo),
}

export default visit